import previous from '../data/tax/fy-2025-26.json';
import current from '../data/tax/fy-2026-27.json';
import payroll from '../data/payroll.json';

export const years = { '2026-27': current, '2025-26': previous };
export type Year = keyof typeof years;
export type Regime = 'old' | 'new';
export const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const round10 = (value: number) => Math.round(value / 10) * 10;
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function hraExemption(year: Year, basic: number, hra: number, rent: number, city: string) {
  const rules = years[year].hra;
  const locationCap = basic * (rules.cities.includes(city) ? rules.metro : rules.other);
  const rentAboveFloor = Math.max(0, rent - basic * rules.rentFloor);
  return { exemption: Math.min(hra, locationCap, rentAboveFloor), locationCap, rentAboveFloor };
}

export function tax(input: {
  year: Year; gross: number; regime: Regime; age?: number; resident?: boolean;
  deductions?: number; hra?: number; rent?: number; basic?: number; city?: string;
  nps?: number; government?: boolean; professionalTax?: number;
}) {
  const { year, gross, regime, age = 35, resident = true, deductions = 0,
    hra = 0, rent = 0, basic = 0, city = '', nps = 0, government = false, professionalTax = 0 } = input;
  const { rates, deductions: rules } = years[year];
  const isNew = regime === 'new';
  const standard = Math.min(gross, isNew ? rules.newStandard : rules.oldStandard);
  const exemptHra = isNew ? 0 : hraExemption(year, basic, hra, rent, city).exemption;
  const npsDeduction = Math.min(nps, basic * (isNew ? rules.newNps : government ? rules.governmentNps : rules.privateOldNps));
  const taxable = round10(Math.max(0, gross + nps - standard - exemptHra - npsDeduction - (isNew ? 0 : deductions + professionalTax)));
  const slabs = (isNew ? rates.new : rates.old).map(row => [...row]);
  if (!isNew && resident && age >= 60) slabs[1][0] = age >= 80 ? rates.oldSuperSenior : rates.oldSenior;
  const slabTax = (amount: number) => slabs.map(([from, rate], i) => ({
    from, to: slabs[i + 1]?.[0], rate,
    tax: Math.max(0, Math.min(amount, slabs[i + 1]?.[0] ?? amount) - from) * rate
  })).filter(row => row.to !== row.from);
  const rows = slabTax(taxable);
  const base = sum(rows.map(row => row.tax));
  const [rebateLimit, rebateMax] = isNew ? rules.newRebate : rules.oldRebate;
  const rebate = resident && taxable <= rebateLimit ? Math.min(base, rebateMax) : 0;
  const rebateRelief = resident && isNew && taxable > rebateLimit ? Math.max(0, base - (taxable - rebateLimit)) : 0;
  const net = base - rebate - rebateRelief;
  const surcharges = isNew ? rates.newSurcharge : rates.oldSurcharge;
  const bracket = surcharges.findLastIndex(([threshold]) => taxable > threshold);
  let surcharge = 0;
  let relief = 0;
  if (bracket >= 0) {
    const [threshold, rate] = surcharges[bracket];
    const previousRate = surcharges[bracket - 1]?.[1] ?? 0;
    surcharge = net * rate;
    const thresholdTax = sum(slabTax(threshold).map(row => row.tax)) * (1 + previousRate);
    relief = Math.max(0, net + surcharge - thresholdTax - (taxable - threshold));
  }
  const cess = (net + surcharge - relief) * rates.cess;
  return { total: round10(net + surcharge - relief + cess), rows, taxable, standard, exemptHra, npsDeduction, rebate, rebateRelief, surcharge, relief, cess };
}

export function salary(input: {
  year: Year; ctc: number; basicPercent: number; hraPercent: number; variable: number;
  pt: number; pf: 'capped' | 'full' | 'none'; regime: Regime; deductions: number; rent: number;
  city: string; nps: number; government: boolean; tds?: number; pfCeiling?: number;
}) {
  const { year, ctc, pt, pf, regime, deductions, rent, city, government, tds, pfCeiling } = input;
  const ceiling = pfCeiling ?? (year === '2025-26' ? payroll.epf.priorCeiling : payroll.currentCeiling.amount);
  const variable = Math.min(ctc, input.variable);
  const nps = Math.min(ctc - variable, input.nps);
  const budget = ctc - variable - nps;
  const gratuityRate = payroll.gratuity.days / payroll.gratuity.workingDays / 12;
  const pfRate = pf === 'none' ? 0 : payroll.epf.rate;
  const basic = Math.min(budget * input.basicPercent / 100, budget / (1 + gratuityRate + pfRate));
  const employerPf = (pf === 'capped' ? Math.min(basic, ceiling * 12) : basic) * pfRate;
  const gratuity = basic * gratuityRate;
  const fixed = budget - employerPf - gratuity;
  const hra = Math.min(fixed - basic, basic * input.hraPercent / 100);
  const special = fixed - basic - hra;
  const gross = fixed + variable;
  const employeePf = employerPf;
  const withholding = tds ?? tax({ year, regime, gross, basic, hra, deductions, rent, city, government, nps, professionalTax: pt }).total;
  const annual = gross - employeePf - withholding - pt;
  return { annual, monthly: annual / 12, fixed, gross, variable, basic, hra, special, employerPf, employeePf, gratuity, withholding, nps };
}

export function emi(principal: number, annualRate: number, months: number, extra = 0, extraMonth = 1, recurring = false) {
  if (!principal || !months) return { payment: 0, interest: 0, saved: 0, rows: [] };
  const rate = annualRate / 1200;
  const payment = rate ? principal * rate / -Math.expm1(-months * Math.log1p(rate)) : principal / months;
  const rows = [];
  let balance = principal;
  for (let month = 1; month <= months && balance > 1e-7; month++) {
    const interest = balance * rate;
    const paid = Math.min(balance, Math.max(0, payment - interest));
    const prepayment = (month === extraMonth || recurring && month > extraMonth) ? Math.min(balance - paid, extra) : 0;
    balance -= paid + prepayment;
    rows.push({ month, interest, principal: paid + prepayment, prepayment, balance: Math.max(0, balance) });
  }
  const interest = sum(rows.map(row => row.interest));
  return { payment, interest, saved: Math.max(0, payment * months - principal - interest), rows };
}

export function sip(monthly: number, lump: number, annualRate: number, months: number, step: number, inflation: number) {
  const rate = Math.pow(1 + annualRate / 100, 1 / 12);
  let invested = lump;
  let future = lump;
  let payment = monthly;
  for (let month = 0; month < months; month++) {
    if (month > 0 && month % 12 === 0) payment *= 1 + step / 100;
    future = future * rate + payment;
    invested += payment;
  }
  return { future, invested, gain: future - invested, real: future / Math.pow(1 + inflation / 100, months / 12) };
}
