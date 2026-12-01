const names: Record<string, [string,string]> = {
  tax:['income-tax-calculator','Compare income tax'], salary:['ctc-to-in-hand-salary-calculator','See your take-home salary'],
  itr:['which-itr-form-should-i-file','Find your ITR form'], hra:['hra-exemption-calculator','Estimate your rent exemption'],
  emi:['emi-calculator','Check your monthly EMI'], prepay:['loan-prepayment-planner','Try a loan prepayment'],
  sip:['sip-calculator','Project a monthly investment'], plan:['my-plan','Compare offers in My Plan'],
  payslip:['learn/read-your-payslip','Read your payslip'], calendar:['tax-calendar','See tax deadlines']
};
const paths: Record<string,string[]> = {
  tax:['salary','hra','itr'], salary:['plan','tax','payslip'], ctc:['salary','plan'], itr:['tax','calendar'],
  emi:['prepay','plan'], prepay:['emi','plan'], hra:['tax','salary'], housing:['emi','prepay'],
  equity:['itr','tax'], gratuity:['payslip','salary'], nps:['tax','sip'], ppf:['tax','sip'], deposit:['sip','tax'],
  gst:['tax','calendar'], sip:['plan','tax']
};
export function nextLinks(id: string) { return (paths[id] ?? []).map(key => names[key]); }
