import { emi, hraExemption, inr, salary, sip, tax, years } from './calc';
import { fields } from './fields';
import { deposits, equity, gratuity, gst, housing, ppf } from './extra';

export function example(id: string) {
  const year = '2026-27';
  const values = Object.fromEntries(fields[id].map(field => [field.name, field.value]));
  const n = (name: string) => Number(values[name] ?? 0);
  const fmt = (value: number) => inr.format(value);
  const date = years[year].rates.lastVerified;
  if (id === 'tax') {
    const gross = n('gross');
    const old = tax({year, gross, regime:'old'});
    const modern = tax({year, gross, regime:'new'});
    return { label:'Example · ' + fmt(gross) + ' salary', result:fmt(modern.total),
      detail:'Estimated new-regime tax, compared with ' + fmt(old.total) + ' under the old regime.',
      date, period:years[year].label, comparisons:[['New regime',modern.total],['Old regime',old.total]] as [string,number][] };
  }
  const result = (label: string, amount: number, detail: string, period = 'Illustrative inputs') =>
    ({label,result:fmt(amount),detail,date,period,comparisons:[] as [string,number][]});
  switch (id) {
    case 'salary': case 'ctc': {
      const amount = salary({year,ctc:n('ctc'),basicPercent:45,hraPercent:40,variable:n('variable'),pt:0,pf:'capped',regime:'new',deductions:0,rent:0,city:'',nps:0,government:false});
      return result('Example · average monthly in-hand pay',amount.monthly,'On an annual package of ' + fmt(n('ctc')) + '.',years[year].label);
    }
    case 'emi': case 'prepay': {
      const loan = emi(n('principal'),n('rate'),n('months'),n('extra'),n('extraMonth'));
      return result(id === 'emi' ? 'Example · monthly instalment' : 'Example · estimated interest saved',id === 'emi' ? loan.payment : loan.saved,fmt(n('principal')) + ' at ' + n('rate') + '% over ' + n('months') + ' months.');
    }
    case 'sip': case 'nps': return result('Example · illustrated future value',sip(n('monthly'),n('lump') || n('current'),n('rate'),n('months'),n('step'),n('inflation')).future,fmt(n('monthly')) + ' invested monthly for ' + n('months') + ' months.');
    case 'hra': return result('Example · old-regime HRA exemption',hraExemption(year,n('basic'),n('hra'),n('rent'),String(values.city)).exemption,'Annual rent of ' + fmt(n('rent')) + ' on eligible salary of ' + fmt(n('basic')) + '.',years[year].label);
    case 'ppf': return result('Example · illustrated PPF balance',ppf(n('deposit'),n('rate'),false).balance,'On annual deposits of ' + fmt(n('deposit')) + ' and an illustrative rate of ' + n('rate') + '%.');
    case 'deposit': return result('Example · maturity value',deposits(n('deposit'),n('rate'),n('months'),false).balance,'A fixed deposit of ' + fmt(n('deposit')) + ' over ' + n('months') + ' months.');
    case 'housing': return result('Example · estimated loan amount',housing(n('pay'),n('commitments'),n('ratio'),n('price'),n('ltv'),n('rate'),n('months')).loan,'Illustrated for monthly take-home pay of ' + fmt(n('pay')) + '.');
    case 'gst': return result('Example · GST amount',gst(n('amount'),n('rate'),false).tax,'On a taxable amount of ' + fmt(n('amount')) + ' at ' + n('rate') + '%.');
    case 'equity': return result('Example · estimated gains tax',equity(year,n('short'),n('long')).total,'On eligible long-term gains of ' + fmt(n('long')) + '.',years[year].label);
    case 'gratuity': return result('Example · estimated gratuity',gratuity(n('wage'),n('months')).benefit,n('months') + ' service months at eligible monthly wages of ' + fmt(n('wage')) + '.');
    case 'itr': return {label:'Example · ordinary salaried filer',result:'Check ITR-1',detail:'For an ordinarily resident employee with eligible salary and no ITR-1 exclusions.',date,period:'AY 2026–27',comparisons:[] as [string,number][]};
    default: throw new Error('Missing example for ' + id);
  }
}
