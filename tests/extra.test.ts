import { expect, it } from 'vitest';
import { deposits, equity, gratuity, gst, housing, ppf } from '../src/lib/extra';
import { emi } from '../src/lib/calc';

it('credits April PPF deposits for the appropriate number of months', () => {
  const early = ppf(100000, 7.1, false);
  const late = ppf(100000, 7.1, true);
  // The first deposit grows for 15 years and the last grows for one.
  const fullMonths = Array.from({length: 15}, (_, i) => 100000 * Math.pow(1.071, i + 1)).reduce((a,b) => a + b);
  expect(early.balance).toBeCloseTo(fullMonths);
  expect(late.balance).toBeCloseTo(fullMonths * (1 + .071 * 11 / 12) / 1.071);
});
it('uses quarterly compounding and the correct number of deposits', () => {
  expect(deposits(100000,8,12,false).balance).toBeCloseTo(100000 * Math.pow(1.02,4));
  expect(deposits(5000,0,12,true).balance).toBe(60000);
});
it('backs 18% GST out of an inclusive ₹1,180 price', () => {
  expect(gst(1180,18,true).base).toBeCloseTo(1000);
  expect(gst(1180,18,true).tax).toBeCloseTo(180);
});
it('credits another gratuity year only above six months and applies the cap', () => {
  expect(gratuity(52000,102).benefit).toBe(240000);
  expect(gratuity(52000,103).benefit).toBe(270000);
  expect(gratuity(1000000,240).benefit).toBe(2000000);
  expect(gratuity(52000,59).eligible).toBe(false);
});
it('uses the tighter of the property and payment limits', () => {
  const result = housing(100000,10000,40,2000000,80,0,120);
  expect(result.payment).toBe(30000);
  expect(result.incomeLimit).toBe(3600000);
  expect(result.loan).toBe(1600000);
});
it('applies the annual equity threshold and adds cess', () => {
  expect(equity('2026-27',0,200000).total).toBe(9750);
  expect(equity('2025-26',10000,125000).total).toBe(2080);
});
it('applies recurring prepayments from the chosen month', () => {
  const result = emi(100000,0,10,10000,2,true);
  expect(result.rows).toHaveLength(6);
  expect(result.rows[0].prepayment).toBe(0);
  expect(result.rows[1].prepayment).toBe(10000);
});
