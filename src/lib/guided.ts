export const guidedFields: Record<string, string[]> = {
  tax:['gross','age','rent','deductions'], salary:['ctc','variable','regime'], ctc:['ctc','variable'],
  emi:['principal','rate','months'], sip:['monthly','months','rate'], hra:['basic','hra','rent','city'],
  ppf:['deposit','rate','later'], deposit:['kind','deposit','months','rate'], housing:['pay','commitments','price','rate','months'],
  gst:['amount','rate','inclusive','inter'], equity:['long','short'], gratuity:['wage','months'],
  nps:['monthly','months','rate'], prepay:['principal','rate','months','extra','extraMonth','recurring'],
  itr:['business','resident','simple']
};
export const hints: Record<string,string> = {
  gross:'Use annual pay before tax, excluding employer pension contributions.', ctc:'Use the annual cost to company from your offer letter.',
  age:'Your age at the end of the income period.', rent:'Enter zero if you do not pay rent. Add your rent allowance details for an exemption estimate.',
  deductions:'Enter eligible old-regime deductions, or enter zero to start.',
  hra:'House Rent Allowance is the rent component of salary.', nps:'National Pension System contribution paid by your employer.',
  basic:'Use the eligible base pay from your payslip or offer.', rate:'Enter the annual percentage.',
  principal:'Enter the principal before interest.', monthly:'Enter the amount you expect to invest each month.',
  pf:'Provident Fund is a retirement contribution from salary.', tds:'Tax deducted at source is income tax withheld by payroll.',
  saving:'Enter only qualifying contributions. Avoid counting these again in other deductions.', health:'Enter your eligible amount. Your limit depends on whom you cover and their age.', interest:'Use eligible interest on a qualifying self-occupied home loan. Scope and limits can vary.',
  pt:'Use the professional tax paid through payroll.', city:'Choose where the rented home is located.'
};
