import { emi, hraExemption, inr, salary, sip, tax, years } from './calc';
import { deposits, equity, gratuity, gst, housing, ppf } from './extra';
import payroll from '../data/payroll.json';
const year = '2026-27';
const fmt = (value: number) => inr.format(value);
const moneyRows = (values: number[], fn: (value: number) => number) => values.map(value => [fmt(value),fmt(fn(value))]);
const offer = (ctc: number) => salary({year,ctc,basicPercent:45,hraPercent:40,variable:0,pt:0,pf:'capped',regime:'new',deductions:0,rent:0,city:'',nps:0,government:false}).monthly;
const rbi = 'https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=12939';
const sebi = 'https://investor.sebi.gov.in/calculators/SIP_Calculator.html';
export const references: Record<string,{source:string,caption:string,head:string[],rows:string[][],scope?:string}> = {
  tax:{source:years[year].rates.source,caption:'Ordinary gross salary, resident under 60, standard deduction only, tax year 2026–27',head:['Salary','New regime','Old regime'],rows:[8,12,15,20,30].map(lakh=>[fmt(lakh*1e5),...(['new','old'] as const).map(regime=>fmt(tax({year,gross:lakh*1e5,regime}).total))]),scope:'For ordinary salaried income. Special-rate income and complex tax situations require a separate calculation.'},
  salary:{source:payroll.currentCeiling.source,caption:'Illustrative monthly cash after payroll deductions under the new regime',head:['Annual offer','Average monthly take-home'],rows:moneyRows([8e5,12e5,15e5],offer)},
  ctc:{source:payroll.epf.source,caption:'Illustrative offers without bonus, professional tax or employer NPS',head:['Annual offer','Average monthly take-home'],rows:moneyRows([8e5,12e5,15e5],offer)},
  emi:{source:rbi,caption:'20-year reducing-balance loan at an illustrative 8.5%',head:['Principal','Monthly EMI'],rows:moneyRows([20e5,35e5,50e5],p=>emi(p,8.5,240).payment)},
  sip:{source:sebi,caption:'Monthly contributions over 10 years at a hypothetical 12% effective annual return',head:['Monthly contribution','Illustrated value'],rows:moneyRows([1000,5000,10000],p=>sip(p,0,12,120,0,0).future)},
  itr:{source:'https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-04/Notification%20No.45_2026.pdf#page=2',caption:'Likely forms for AY 2026–27',head:['Situation','Check first'],rows:[['Ordinarily resident salaried filer meeting ITR-1 rules','ITR-1'],['Salary with ineligible short-term gains, no business','ITR-2'],['Business income','ITR-3 or ITR-4']]},
  hra:{source:years[year].hra.source,caption:'Tax year 2026–27, eligible salary ₹4 lakh and HRA ₹3 lakh in Bengaluru',head:['Annual rent','Estimated exemption'],rows:moneyRows([1e5,2e5,3e5],r=>hraExemption(year,4e5,3e5,r,'Bengaluru').exemption)},
  ppf:{source:'https://www.indiapost.gov.in/banking-services/savings?card_title=Public+Provident+Fund',caption:'Fixed illustrative 7.1% rate, deposits by 5 April over 15 full financial years',head:['Annual deposit','Illustrated balance'],rows:moneyRows([500,50000,100000],d=>ppf(d,7.1,false).balance)},
  deposit:{source:'https://sbi.bank.in/en/web/student-platform/maturity-value-calculator',caption:'Fixed deposit for 24 months, illustrative 7% rate',head:['Deposit','Maturity amount'],rows:moneyRows([25000,50000,100000],d=>deposits(d,7,24,false).balance)},
  housing:{source:rbi,caption:'40% payment allowance, no other EMI, ₹60 lakh property, 80% loan-to-value, 8.5% for 20 years',head:['Monthly take-home','Illustrated loan'],rows:moneyRows([50000,75000,100000],p=>housing(p,0,40,60e5,80,8.5,240).loan)},
  gst:{source:'https://cbic-gst.gov.in/hindi/sectoral-faq.html',caption:'Worked examples using an assumed 18% GST rate',head:['Before GST','With GST'],rows:moneyRows([500,1000,2000],p=>gst(p,18,false).total)},
  equity:{source:'https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-198-76',caption:'Eligible long-term listed equity gains, including cess and excluding surcharge',head:['Annual long-term gains','Illustrated tax'],rows:moneyRows([125000,200000,300000],g=>equity(year,0,g).total)},
  gratuity:{source:payroll.gratuity.source,caption:'Monthly-rated employees with eight eligible credited years',head:['Monthly eligible wage','Estimated gratuity'],rows:moneyRows([26000,52000,78000],p=>gratuity(p,96).benefit)},
  nps:{source:'https://www.pfrda.org.in/',caption:'20 years at an illustrative 8%, no opening balance',head:['Monthly contribution','Illustrated corpus'],rows:moneyRows([2000,5000,10000],p=>sip(p,0,8,240,0,0).future)},
  prepay:{source:rbi,caption:'₹25 lakh at 8.5% over 20 years with one prepayment in month 12',head:['Prepayment','Estimated interest saved'],rows:moneyRows([50000,100000,200000],e=>emi(25e5,8.5,240,e,12).saved)}
};
