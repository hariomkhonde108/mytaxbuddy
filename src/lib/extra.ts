import assumptions from '../data/extra.json';
import payroll from '../data/payroll.json';
import { years, type Year } from './calc';

export function ppf(deposit: number, rate: number, later: boolean) {
  const { years: duration, depositIncrement } = assumptions.ppf;
  const contribution = Math.round(deposit / depositIncrement) * depositIncrement;
  let balance = 0;
  for (let year = 0; year < duration; year++) {
    balance += contribution + (balance + contribution * (later ? 11 / 12 : 1)) * rate / 100;
  }
  return { balance, contribution, deposited: contribution * duration };
}

export function deposits(amount: number, rate: number, months: number, recurring: boolean) {
  const monthly = Math.log1p(rate / 400) / 3;
  let balance = amount * Math.exp(monthly * months);
  if (recurring) {
    balance = 0;
    for (let month = 1; month <= months; month++) balance += amount * Math.exp(monthly * month);
  }
  return { balance, deposited: recurring ? amount * months : amount };
}

export function gst(amount: number, rate: number, inclusive: boolean) {
  const factor = 1 + rate / 100;
  const base = inclusive ? amount / factor : amount;
  return { base, tax: base * rate / 100, total: inclusive ? amount : amount * factor };
}

export function gratuity(wage: number, months: number) {
  const eligible = months >= assumptions.gratuity.ordinaryMinimumMonths;
  const credited = Math.floor(months / 12) + Number(months % 12 > assumptions.gratuity.roundUpAfterMonths);
  const raw = eligible ? wage * credited * payroll.gratuity.days / payroll.gratuity.workingDays : 0;
  return { eligible, credited, raw, benefit: Math.min(raw, assumptions.gratuity.cap) };
}

export function housing(pay: number, commitments: number, ratio: number, price: number, ltv: number, rate: number, months: number) {
  const payment = Math.max(0, pay * ratio / 100 - commitments);
  const monthlyRate = rate / 1200;
  const incomeLimit = payment * (monthlyRate ? -Math.expm1(-months * Math.log1p(monthlyRate)) / monthlyRate : months);
  const securityLimit = price * ltv / 100;
  return { payment, incomeLimit, securityLimit, loan: Math.min(incomeLimit, securityLimit) };
}

export function equity(year: Year, shortGain: number, longGain: number) {
  const rules = assumptions.equity[year];
  const shortTax = shortGain * rules.shortRate;
  const longTaxable = Math.max(0, longGain - rules.longThreshold);
  const longTax = longTaxable * rules.longRate;
  const cess = (shortTax + longTax) * years[year].rates.cess;
  return { shortTax, longTaxable, longTax, cess, total: shortTax + longTax + cess };
}
