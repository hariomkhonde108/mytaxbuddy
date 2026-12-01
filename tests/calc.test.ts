import { describe, expect, it } from 'vitest';
import { emi, salary, sip, tax } from '../src/lib/calc';
const year = '2026-27' as const;
describe('tax', () => {
  // Official Finance Act slabs and section 156. Gross below includes the standard deduction.
  it.each([0, 475000, 875000, 1275000])('zero for a resident at gross %i within rebate limit', gross => {
    expect(tax({ year, gross, regime:'new' }).total).toBe(0);
  });
  it('caps pre-cess tax at ₹10,000 on ₹12.10 lakh taxable', () => expect(tax({ year, gross:1285000, regime:'new' }).total).toBe(10400));
  it('charges non-resident ₹60,000 plus cess at ₹12 lakh taxable', () => expect(tax({ year, gross:1275000, regime:'new', resident:false }).total).toBe(62400));
  it('old regime rebate clears ₹12,500 on ₹5 lakh taxable', () => expect(tax({ year,gross:550000,regime:'old' }).total).toBe(0));
  it('old levy on ₹6 lakh taxable is ₹32,500 plus cess', () => expect(tax({ year,gross:650000,regime:'old' }).total).toBe(33800));
  it('resident senior saves ₹2,500 before cess at ₹6 lakh taxable', () => expect(tax({ year,gross:650000,age:60,regime:'old' }).total).toBe(31200));
  it('resident super-senior pays 20% on ₹1 lakh before cess', () => expect(tax({ year,gross:650000,age:80,regime:'old' }).total).toBe(20800));
  it('surcharge relief caps additional pre-cess tax at ₹1,000 just over ₹50 lakh', () => {
    expect(tax({ year,gross:5076000,regime:'new' }).total - tax({ year,gross:5075000,regime:'new' }).total).toBe(1040);
  });
  it('metro HRA cap is half of eligible salary', () => expect(tax({ year,gross:1000000,basic:400000,hra:300000,rent:300000,city:'Bengaluru',regime:'old' }).exemptHra).toBe(200000));
  it('non-metro HRA cap is 40% of eligible salary', () => expect(tax({ year,gross:1000000,basic:400000,hra:300000,rent:300000,regime:'old' }).exemptHra).toBe(160000));
  it('Bengaluru used the 40% HRA cap in FY 2025–26', () => expect(tax({ year:'2025-26',gross:1000000,basic:400000,hra:300000,rent:300000,city:'Bengaluru',regime:'old' }).exemptHra).toBe(160000));
  it('new-regime NPS deduction is capped at 14% of ₹5 lakh', () => expect(tax({ year,gross:1000000,basic:500000,nps:100000,regime:'new' }).npsDeduction).toBe(70000));
});
describe('salary', () => {
  const base = { year,ctc:1200000,basicPercent:50,hraPercent:40,variable:0,pt:0,pf:'capped' as const,regime:'new' as const,deductions:0,rent:0,city:'',nps:0,government:false };
  it('caps current PF estimate at 12% of ₹25,000 × 12', () => expect(salary(base).employeePf).toBe(36000));
  it('caps previous-year PF at 12% of ₹15,000 × 12', () => expect(salary({ ...base, year:'2025-26' }).employeePf).toBe(21600));
  it('full PF is 12% of ₹6 lakh basic', () => expect(salary({ ...base, pf:'full' }).employeePf).toBe(72000));
  it('uses 15 days of gratuity provision at ₹50,000 monthly basic divided by 26', () => expect(salary(base).gratuity).toBeCloseTo(28846.15,2));
  it('subtracts exactly ₹12,000 manual annual TDS', () => expect(salary({ ...base,tds:0 }).monthly - salary({ ...base,tds:12000 }).monthly).toBeCloseTo(1000));
});
describe('emi', () => {
  it('divides zero-interest principal across instalments', () => expect(emi(120000,0,12).payment).toBe(10000));
  it('charges exactly 1% interest over one month at 12% nominal', () => expect(emi(100000,12,1).payment).toBeCloseTo(101000));
  it('uses zero-interest prepayment to remove two instalments', () => expect(emi(120000,0,12,20000,1).rows).toHaveLength(10));
  it('zero principal has no interest', () => expect(emi(0,12,12).interest).toBe(0));
  it('prepayment of remaining principal saves the second payment’s interest', () => {
    const loan = emi(10000,12,2,10000,1);
    expect(loan.interest).toBe(100);
    expect(loan.saved).toBeCloseTo((10000 - (loan.payment - 100)) / 100);
  });
});
describe('sip', () => {
  it('accumulates ₹12,000 at zero return', () => expect(sip(1000,0,0,12,0,0).future).toBe(12000));
  it('compounds ₹10,000 at 10% effective for two years', () => expect(sip(0,10000,10,24,0,0).future).toBeCloseTo(12100));
  it('adds ₹12,000 first year and ₹13,200 second year at zero return', () => expect(sip(1000,0,0,24,10,0).future).toBe(25200));
  it('discounts ₹11,000 one year at 10% inflation to ₹10,000', () => expect(sip(0,11000,0,12,0,10).real).toBeCloseTo(10000));
  it('halves ₹10,000 in one year at −50% return', () => expect(sip(0,10000,-50,12,0,0).future).toBeCloseTo(5000));
});

it('matches the published salary examples and what-if deduction', () => {
  expect(tax({year:'2026-27',gross:1000000,regime:'new'}).total).toBe(0);
  expect(tax({year:'2026-27',gross:1000000,regime:'old'}).total).toBe(106600);
  expect(tax({year:'2026-27',gross:1500000,deductions:543750,regime:'old'}).total).toBe(97500);
  expect(tax({year:'2026-27',gross:1500000,deductions:150000,regime:'old'}).total).toBe(210600);
});
