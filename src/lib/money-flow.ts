import { inr, salary } from './calc';
import { fields } from './fields';

type Pay = ReturnType<typeof salary>;

export function defaultSalary(ctc: number, variable = 0) {
  return salary({year:'2026-27',ctc,basicPercent:45,hraPercent:40,variable,pt:0,pf:'capped',regime:'new',deductions:0,rent:0,city:'',nps:0,government:false});
}

export const exampleCtc = Number(fields.salary.find(field => field.name === 'ctc')!.value);

export function moneyFlow(pay: Pay, professionalTax = 0) {
  const bands = [
    {label:'Take-home pay', amount:pay.annual, tone:'positive'},
    {label:'Income tax', amount:pay.withholding, tone:'outflow'},
    {label:'Employee PF', amount:pay.employeePf, tone:'deduction'},
    {label:'Other costs', amount:pay.employerPf + pay.gratuity + pay.nps + professionalTax, tone:'other'}
  ];
  const total = bands.reduce((sum, {amount}) => sum + amount, 0);
  let top = 20;
  const svg = bands.some(band=>band.amount < 0) || !total ? '' : bands.map(({amount,tone},index) => {
    if (amount <= 0) return '';
    const height = amount / total * 72;
    const start = top + height / 2;
    top += height;
    const end = [37,80,102,121][index];
    return '<path class="flow-path tone-' + tone + '" d="M12 ' + start + ' H62 C152 ' + start + ' 187 ' + end + ' 301 ' + end + ' H426" stroke-width="' + height + '"/>';
  }).join('');
  const legend = bands.map(({label,amount,tone}) =>
    '<div class="flow-label"><dt><i class="flow-key tone-' + tone + '" aria-hidden="true"></i>' + label + '</dt><dd>' + inr.format(amount) + '</dd></div>').join('');
  return '<figure class="money-flow"><figcaption><span>Annual CTC split</span><b>' + inr.format(total) + '</b></figcaption>' +
    (svg ? '<svg class="flow-diagram" viewBox="0 0 440 134" preserveAspectRatio="none" fill="none" aria-hidden="true">' + svg + '</svg>' : '') +
    '<dl class="flow-legend">' + legend + '</dl></figure>';
}
