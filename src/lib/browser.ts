import { moneyFlow } from './money-flow';
import { chart } from './chart';
import { guidedFields } from './guided';
import { emi, hraExemption, inr, salary, sip, tax, years, type Year } from './calc';
import payroll from '../data/payroll.json';
import { deposits, equity, gratuity, gst, housing, ppf } from './extra';

const root = document.querySelector<HTMLElement>('[data-tool]')!;
const form = root.querySelector<HTMLFormElement>('form')!;
const summary = root.querySelector<HTMLElement>('.summary')!;
const breakdown = root.querySelector<HTMLElement>('.breakdown')!;
const status = root.querySelector<HTMLElement>('.share-status')!;
const controls = Array.from(form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name]'));
const sliders = Array.from(form.querySelectorAll<HTMLInputElement>('[data-for]'));
const fmt = (n: number) => inr.format(n);
const abbreviated = (n: number) => Math.abs(n) >= 10000000 ? (n / 10000000).toFixed(2) + ' crore' : Math.abs(n) >= 100000 ? (n / 100000).toFixed(2) + ' lakh' : '';
function safeValue(control: HTMLInputElement | HTMLSelectElement, value: string) {
  if (control instanceof HTMLSelectElement) return Array.from(control.options).some(o => o.value === value) ? value : control.value;
  value = value.replaceAll(',', '');
  if (!value.trim() || !Number.isFinite(Number(value))) return '0';
  return String(Math.min(Number(control.dataset.max ?? control.max), Math.max(Number(control.dataset.min ?? control.min), Number(value))));
}
function readHash(resetMissing = false) {
  const params = new URLSearchParams(location.hash.slice(1));
  for (const control of controls) {
    const value = params.get(control.name);
    if (control instanceof HTMLSelectElement && resetMissing) control.selectedIndex = Array.from(control.options).findIndex(option => option.defaultSelected);
    if (control instanceof HTMLInputElement && resetMissing) control.value = control.defaultValue;
    if (value !== null) control.value = safeValue(control, value);
  }
}
type Line = [string, string];
const line = (label: string, value: number): Line => [label, fmt(value)];
const table = (rows: Line[]) => '<dl class="ledger">' + rows.map(([label,val]) => '<div><dt>' + label + '</dt><dd>' + val + '</dd></div>').join('') + '</dl>';
const mobileResult = document.querySelector<HTMLAnchorElement>('.mobile-result')!;
new IntersectionObserver(([entry]) => { mobileResult.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0; }).observe(summary);
let showingExample = !location.hash;
let priorAmount: number | undefined;
let animation = 0;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function show(label: string, key: string | number, detail: string, period = '', explanation = '', flow = '') {
  cancelAnimationFrame(animation);
  const shorthand = typeof key === 'number' && !flow ? abbreviated(key) : '';
  if (showingExample && !flow) label = 'Example · ' + label;
  summary.innerHTML = '<span>' + label + '</span><strong>' + (typeof key === 'number' ? fmt(key) : key) + '</strong>' +
    [explanation, shorthand, period].filter(Boolean).map(value => '<small>' + value + '</small>').join('') + flow;
  const amount = summary.querySelector('strong')!;
  if (typeof key === 'number' && priorAmount !== undefined && key !== priorAmount && !reducedMotion.matches) {
    const from = priorAmount;
    const start = performance.now();
    const count = (now: number) => {
      const progress = Math.min(1,(now-start)/160);
      amount.textContent = fmt(from + (key - from) * (1 - (1-progress) ** 3));
      if (progress < 1) animation = requestAnimationFrame(count);
    };
    amount.setAttribute('aria-label',fmt(key));
    animation = requestAnimationFrame(count);
  }
  if (flow && typeof key === 'number' && priorAmount !== undefined && key !== priorAmount && !reducedMotion.matches) {
    summary.querySelector('.flow-diagram')?.animate([{opacity:.68},{opacity:1}],{duration:180,easing:'ease-out'});
  }
  priorAmount = typeof key === 'number' ? key : undefined;
  const priorWidths = new Map([...breakdown.querySelectorAll<HTMLElement>('[data-segment]')].map(segment => [segment.dataset.segment, segment.style.width]));
  breakdown.innerHTML = detail;
  if (!reducedMotion.matches) for (const segment of breakdown.querySelectorAll<HTMLElement>('[data-segment]')) {
    const before = priorWidths.get(segment.dataset.segment);
    const after = segment.style.width;
    if (before && before !== after) segment.animate([{width:before},{width:after}],{duration:220,easing:'ease-out'});
  }
  mobileResult.querySelector('strong')!.textContent = typeof key === 'number' ? fmt(key) : key;
}
function render() {
  for (const slider of sliders) {
    const control = controls.find(c => c.name === slider.dataset.for);
    if (!(control instanceof HTMLInputElement)) continue;
    const numeric = safeValue(control, control.value);
    slider.max = String(Math.min(Number(control.dataset.max ?? control.max), Math.max(Number(slider.max), Number(numeric))));
    slider.value = numeric;
    slider.setAttribute('aria-valuetext', fmt(Number(numeric)));
  }
  const val = (name: string) => {
    const control = controls.find(c => c.name === name);
    return control ? safeValue(control, control.value) : '';
  };
  const n = (name: string) => Number(val(name));
  const yes = (name: string) => val(name) === 'yes';
  const year = (val('year') || '2026-27') as Year;
  const period = years[year].label;
  if (root.dataset.tool === 'tax') {
    const input = { year, gross: n('gross'), age: n('age'), resident: yes('resident'), deductions: n('deductions') + Math.min(n('saving'), years[year].whatIf.savingsLimit) + Math.min(n('health'), years[year].whatIf.healthUpperLimit) + Math.min(n('interest'), years[year].whatIf.homeInterestLimit),
      basic: n('basic'), hra: n('hra'), rent: n('rent'), city: val('city'), nps: n('nps'), government: yes('government'), professionalTax: n('pt') };
    const old = tax({ ...input, regime: 'old' });
    const modern = tax({ ...input, regime: 'new' });
    root.dataset.oldTax = String(old.total);
    root.dataset.newTax = String(modern.total);
    const diff = old.total - modern.total;
    const details = (heading: string, result: typeof old) => '<details><summary>' + heading + ' tax breakdown</summary>' + table([
      line('Standard deduction', result.standard), line('HRA exemption', result.exemptHra), line('Employer NPS deduction', result.npsDeduction), line('Taxable income', result.taxable),
      ...result.rows.map(({ from, to, rate, tax: amount }) => line((to ? fmt(from) + ' to ' + fmt(to) : 'Above ' + fmt(from)) + ' · ' + Math.round(rate * 100) + '%', amount)),
      line('Rebate', result.rebate), line('Rebate marginal relief', result.rebateRelief), line('Surcharge', result.surcharge),
      line('Surcharge marginal relief', result.relief), line('Health and education cess', result.cess), line('Total tax', result.total)
    ]) + '</details>';
    const winner = diff >= 0 ? 'new' : 'old';
    show(diff ? fmt(Math.abs(diff)) + ' less than the other regime' : 'Both regimes have the same tax', Math.min(old.total, modern.total),
      chart([['New regime', modern.total,'outflow'], ['Old regime', old.total,'outflow']], 'Annual tax by regime', 'comparison') + details('New regime', modern) + details('Old regime', old), period, 'Estimated ' + winner + '-regime tax.');
  } else if (root.dataset.tool === 'salary' || root.dataset.tool === 'ctc') {
    const isCtc = root.dataset.tool === 'ctc';
    const s = salary({ year, ctc: n('ctc'), basicPercent: isCtc ? 45 : n('basic'), hraPercent: isCtc ? 40 : n('hra'), variable: n('variable'),
      pt: n('pt'), pf: isCtc ? 'capped' : val('pf') as 'capped' | 'full' | 'none', regime: val('regime') === 'old' ? 'old' : 'new',
      deductions: n('deductions'), rent: n('rent'), city: val('city'), nps: n('nps'), government: yes('government'),
      tds: yes('manual') ? n('tds') : undefined,
      pfCeiling: val('ceiling') === 'prior' ? payroll.epf.priorCeiling : val('ceiling') === 'current' ? payroll.currentCeiling.amount : undefined });
    const hero = root.hasAttribute('data-flow');
    const payChart = hero ? '' : chart([['Annual in-hand',s.annual,'positive'],['Income tax withheld',s.withholding,'outflow'],['Other payroll deductions',s.employeePf + n('pt'),'deduction'],['Employer costs',s.employerPf + s.gratuity + s.nps,'deduction']], 'Where your annual package goes');
    show(hero ? 'Estimated monthly take-home' : 'Average monthly in-hand pay', s.monthly, payChart +
      '<details><summary>See salary breakdown</summary>' + table([line('Basic pay', s.basic), line('HRA', s.hra), line('Special allowance', s.special), line('Employer PF', s.employerPf), line('Gratuity provision', s.gratuity),
        line('Employer NPS', s.nps), line('Annual gross pay', s.gross), line('Employee PF', s.employeePf), line('Professional tax', n('pt')), line('Annual TDS', s.withholding), line('Annual in-hand pay', s.annual)]) + '</details>' +
      (isCtc ? '<p>Illustrative pay split using 45% basic pay, HRA at 40% of basic pay, capped PF and the new tax regime.</p><a href="/ctc-to-in-hand-salary-calculator/">Model your own pay split</a>' : ''), period, '', hero ? moneyFlow(s,n('pt')) : '');
  } else if (root.dataset.tool === 'hra') {
    const h = hraExemption(year, n('basic'), n('hra'), n('rent'), val('city'));
    show('Estimated old-regime exemption', h.exemption,
      table([line('HRA received', n('hra')), line('City-based salary cap', h.locationCap), line('Rent above 10% of eligible salary', h.rentAboveFloor), line('Taxable HRA', n('hra') - h.exemption)]), period);
  } else if (root.dataset.tool === 'emi' || root.dataset.tool === 'prepay') {
    const e = emi(n('principal'), n('rate'), Math.floor(n('months')), n('extra'), Math.floor(n('extraMonth')), yes('recurring'));
    const schedule = '<details><summary>Amortisation schedule · ' + e.rows.length + ' payments</summary><div class="table-scroll" tabindex="0" role="region" aria-label="Amortisation schedule"><table><thead><tr><th scope="col">Month</th><th scope="col">Principal</th><th scope="col">Interest</th><th scope="col">Prepaid</th><th scope="col">Balance</th></tr></thead><tbody>' +
      e.rows.map(r => '<tr><th scope="row">' + r.month + '</th><td>' + fmt(r.principal) + '</td><td>' + fmt(r.interest) + '</td><td>' + fmt(r.prepayment) + '</td><td>' + fmt(r.balance) + '</td></tr>').join('') + '</tbody></table></div></details>';
    show(root.dataset.tool === 'prepay' ? 'Interest saved' : 'Monthly instalment', root.dataset.tool === 'prepay' ? e.saved : e.payment, chart([['Principal',n('principal'),'deduction'],['Interest',e.interest,'outflow']], 'Total loan cost') + table([line('Scheduled EMI', e.payment), line('Interest without prepayment', e.interest + e.saved), line('Interest saved by prepayment', e.saved), ['Months saved', String(e.payment ? Math.floor(n('months')) - e.rows.length : 0)]]) + schedule);
  } else if (root.dataset.tool === 'sip') {
    const s = sip(n('monthly'), n('lump'), n('rate'), Math.floor(n('months')), n('step'), n('inflation'));
    show('Illustrated future value', s.future, chart([['Invested',s.invested,'deduction'],[s.gain < 0 ? 'Value lost' : 'Growth',s.gain,s.gain < 0 ? 'outflow' : 'positive']], s.gain < 0 ? 'Investment and loss' : 'Projected investment value') + table([line('Value in today’s rupees', s.real)]) + '<p>This is an illustration. Returns fluctuate.</p>');
  } else if (root.dataset.tool === 'ppf') {
    const p = ppf(n('deposit'), n('rate'), yes('later'));
    show('Illustrated PPF balance', p.balance,
      chart([['Deposits',p.deposited,'deduction'],['Interest',p.balance - p.deposited,'positive']], 'Projected PPF balance') + table([line('Annual deposit used', p.contribution)]));
  } else if (root.dataset.tool === 'deposit') {
    const d = deposits(n('deposit'), n('rate'), Math.floor(n('months')), val('kind') === 'rd');
    show('Estimated maturity value', d.balance, chart([['Deposited',d.deposited,'deduction'],['Interest before tax',d.balance - d.deposited,'positive']], 'Estimated maturity value'));
  } else if (root.dataset.tool === 'housing') {
    const h = housing(n('pay'), n('commitments'), n('ratio'), n('price'), n('ltv'), n('rate'), Math.floor(n('months')));
    show('Illustrated loan amount', h.loan, table([line('Available monthly EMI', h.payment), line('Income-based limit', h.incomeLimit),
      line('Property-based limit', h.securityLimit), line('Property price less illustrated loan', n('price') - h.loan)]));
  } else if (root.dataset.tool === 'gst') {
    const g = gst(n('amount'), n('rate'), yes('inclusive'));
    const exact = new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR' });
    const amount = (label: string, value: number): Line => [label, exact.format(value)];
    const parts = yes('inter') ? [amount('IGST', g.tax)] : [amount('CGST', g.tax / 2), amount('SGST or UTGST', g.tax / 2)];
    show('GST amount', exact.format(g.tax), table([amount('Price before GST', g.base), ...parts, amount('Price with GST', g.total)]));
  } else if (root.dataset.tool === 'equity') {
    const e = equity(year, n('short'), n('long'));
    show('Estimated tax with cess', e.total, table([line('Short-term gains tax', e.shortTax), line('Taxable long-term gains', e.longTaxable),
      line('Long-term gains tax', e.longTax), line('Health and education cess', e.cess)]), period);
  } else if (root.dataset.tool === 'gratuity') {
    const g = gratuity(n('wage'), Math.floor(n('months')));
    show('Estimated statutory gratuity', g.benefit, g.eligible ? table([['Credited years', String(g.credited)], line('Calculated before statutory cap', g.raw)]) :
      '<p>This service period is below five years under the ordinary eligibility assumption.</p>');
  } else if (root.dataset.tool === 'nps') {
    const s = sip(n('monthly'), n('current'), n('rate'), Math.floor(n('months')), 0, 0);
    const annuity = s.future * n('annuity') / 100;
    show('Illustrated retirement corpus', s.future, chart([['Available before taxes',s.future - annuity,'positive'],['Allocated to annuity',annuity,'deduction']], 'Illustrated corpus allocation') +
      table([line('Illustrated monthly annuity before tax', annuity * n('payout') / 1200)]));
  } else {
    const business = val('business');
    const resident = val('resident');
    const simple = val('simple');
    const result = business === 'yes' ? 'Check ITR-3 or ITR-4' : business === 'unknown' ? 'Start with your income type' : resident === 'no' || simple === 'no' ? 'Likely ITR-2' : resident === 'yes' && simple === 'yes' ? 'Likely ITR-1' : 'Complete the eligibility questions';
    show('Likely return form', showingExample && business === 'unknown' ? 'Check ITR-1 for a straightforward salaried example' : result, '<p>ITR-4 has separate presumptive-tax eligibility rules. Use the official form instructions below to confirm your choice.</p>', years['2025-26'].label);
  }
}
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', event => {
  showingExample = false;
  const target = event.target;
  if (target instanceof HTMLInputElement && target.name && !target.dataset.for) {
    const entered = Number(target.value.replaceAll(',', ''));
    const bounded = Number(safeValue(target,target.value));
    const notice = form.querySelector<HTMLElement>('[data-input-feedback]')!;
    notice.textContent = Number.isFinite(entered) && entered !== bounded ? 'The estimate uses ' + bounded.toLocaleString('en-IN') + ' within the supported range.' : '';
  }
  if (target instanceof HTMLInputElement && target.dataset.for) controls.find(c => c.name === target.dataset.for)!.value = grouped(Math.round(Number(target.value)));
  if (target instanceof HTMLInputElement && target.dataset.max) {
    const right = target.value.slice(target.selectionStart ?? target.value.length).replace(/\D/g, '').length;
    target.value = grouped(Number(target.value.replace(/\D/g, '')) || 0);
    let caret = target.value.length;
    for (let remaining = right; remaining > 0 && caret > 0; caret--) if (/\d/.test(target.value[caret - 1])) remaining--;
    target.setSelectionRange(caret, caret);
  }
  if (target instanceof HTMLSelectElement && ['year','regime'].includes(target.name)) localStorage.setItem('mtb:' + target.name, target.value);
  render();
});
form.addEventListener('reset', () => {
  showingExample = true;
  history.replaceState(null, '', location.pathname);
  status.textContent = '';
  requestAnimationFrame(render);
});
root.querySelector('[data-share]')!.addEventListener('click', async () => {
  const url = new URL(location.href);
  url.hash = new URLSearchParams(controls.map(c => [c.name, safeValue(c, c.value)])).toString();
  try {
    await navigator.clipboard.writeText(url.href);
    status.textContent = 'Link copied. It includes the inputs you entered.';
  } catch {
    history.replaceState(null, '', url);
    status.textContent = 'Copy the link from your address bar. It includes the inputs you entered.';
  }
});
window.addEventListener('hashchange', () => { showingExample = !location.hash; readHash(true); render(); });
const grouped = (amount: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount);
for (const control of controls) {
  const preference = ['year','regime'].includes(control.name) && localStorage.getItem('mtb:' + control.name);
  if (preference) control.value = safeValue(control, preference);
}
readHash();
for (const control of controls) if (control instanceof HTMLInputElement && control.dataset.max) control.value = grouped(Number(safeValue(control, control.value)));
const steps = guidedFields[root.dataset.tool!];
const questions = Array.from(form.querySelectorAll<HTMLElement>('[data-question]'));
const progress = form.querySelector<HTMLProgressElement>('[data-steps]')!;
const mode = form.querySelector<HTMLButtonElement>('[data-mode]')!;
const back = form.querySelector<HTMLButtonElement>('[data-back]')!;
const next = form.querySelector<HTMLButtonElement>('[data-next]')!;
let step = 0;
let whatIf = false;
let detailed = localStorage.getItem('mtb:mode') === 'detailed';
function guide() {
  form.dataset.detailed = String(detailed || whatIf);
  form.querySelector<HTMLElement>('[data-refinement-intro]')!.hidden = !whatIf;
  mode.setAttribute('aria-pressed', String(detailed && !whatIf));
  mode.textContent = detailed && !whatIf ? 'Guided mode' : 'Detailed mode';
  for (const question of questions) question.hidden = whatIf ? !question.hasAttribute('data-refinement') : !detailed && Number(question.dataset.question) !== step;
  progress.value = step + 1;
  form.querySelector('[data-progress]')!.textContent = whatIf ? 'Reduce your tax · What-if' : detailed ? 'All inputs' : 'Question ' + (step + 1) + ' of ' + steps.length;
  back.hidden = step === 0;
  next.textContent = step === steps.length - 1 ? 'See result' : 'Continue';
}
mode.addEventListener('click', () => { detailed = whatIf || !detailed; whatIf = false; localStorage.setItem('mtb:mode', detailed ? 'detailed' : 'guided'); guide(); });
back.addEventListener('click', () => { step--; guide(); form.querySelector<HTMLElement>('.field:not([hidden]) [name]')?.focus(); });
next.addEventListener('click', () => {
  if (step === steps.length - 1) { summary.tabIndex = -1; summary.focus(); root.dispatchEvent(new Event('mtb:completed')); return; }
  step++; guide(); form.querySelector<HTMLElement>('.field:not([hidden]) [name]')?.focus();
});
document.querySelector('[data-what-if]')?.addEventListener('click', () => {
  whatIf = true; guide();
  form.querySelector<HTMLElement>('[name=saving]')?.focus();
});
form.inert = false;
guide();
render();
