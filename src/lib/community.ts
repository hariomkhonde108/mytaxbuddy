import { inr, years, type Year } from './calc';
const panel = document.querySelector<HTMLElement>('[data-community]')!;
const tool = document.querySelector<HTMLElement>('[data-tool]')!;
const exact = panel.querySelector<HTMLInputElement>('[data-exact]')!;
const status = panel.querySelector<HTMLElement>('[data-question-status]')!;
const draft = panel.querySelector<HTMLTextAreaElement>('textarea')!;
const field = (name: string) => tool.querySelector<HTMLInputElement | HTMLSelectElement>('[name="' + name + '"]')?.value ?? '';
const number = (name: string, max = 100_000_000) => {
  const raw = field(name).replaceAll(',','');
  return /^\d+(?:\.\d+)?$/.test(raw) && Number(raw) <= max ? Number(raw) : 0;
};
const range = (value:number,step:number,format:(x:number)=>string) => {
  if (exact.checked || value === 0) return format(value);
  const low = Math.floor(value / step) * step;
  return format(low) + '–' + format(low + step);
};
const money = (value:number,step:number) => range(value,step,n=>inr.format(n));
const plain = (value:number,step:number) => range(value,step,n=>String(n));
function question() {
  const year = field('year') === '2025-26' ? '2025-26' : '2026-27';
  const period = years[year as Year].label;
  switch (tool.dataset.tool) {
    case 'tax': {
      const bills = [Number(tool.dataset.oldTax),Number(tool.dataset.newTax)];
      return 'Salaried resident example for ' + period + '. Gross annual salary ' + money(number('gross'),250000) + ', age ' + plain(number('age',120),10)
        + ', monthly rent ' + money(Math.round(number('rent') / 12),5000) + ', eligible savings deduction ' + money(number('saving'),25000) + '. '
        + (bills.every(Number.isFinite) ? 'Estimated old regime ' + money(bills[0],25000) + ' and new regime ' + money(bills[1],25000) + '. ' : '')
        + 'What should I double-check before choosing a regime?';
    }
    case 'salary': return 'I am comparing a salaried offer for ' + period + '. Annual cost to company is ' + money(number('ctc'),250000)
      + ', with expected annual variable pay of ' + money(number('variable'),50000) + '. Which parts of the offer should I check when estimating take-home pay?';
    case 'itr': return 'I am checking which Indian income tax return form to use for AY 2026–27. Business income: '
      + (field('business') === 'yes' ? 'yes' : field('business') === 'no' ? 'no' : 'to confirm')
      + '. Ordinarily resident: ' + (field('resident') === 'yes' ? 'yes' : field('resident') === 'no' ? 'no' : 'to confirm')
      + '. What should I check in the official eligibility instructions?';
    case 'sip': return 'I am illustrating a monthly investment of ' + money(number('monthly'),2500) + ' over ' + plain(number('months',600),12)
      + ' months. What assumptions and risks should I check before relying on a projected balance?';
    default: return 'I am comparing a loan of ' + money(number('principal'),500000) + ' over ' + plain(number('months',600),12)
      + ' months at an annual rate of ' + plain(number('rate',100),1) + '%. Which fees and prepayment terms should I check?';
  }
}
panel.querySelector('[data-copy-question]')!.addEventListener('click',async () => {
  draft.value = question();
  panel.querySelector<HTMLElement>('[data-question-preview]')!.hidden = false;
  try { await navigator.clipboard.writeText(draft.value); status.textContent = 'Question copied on this device. Review it before posting.'; }
  catch { draft.focus(); draft.select(); status.textContent = 'Select and copy the draft from the text box.'; }
});
