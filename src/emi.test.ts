import { describe, expect, it } from 'vitest';
import { calculateEmi, EMI_LIMITS, validateEmiInputs } from './emi';

describe('calculateEmi', () => {
  it('computes monthly EMI, total interest, and total payment accurately', () => {
    const result = calculateEmi(500_000, 10.5, 60);

    expect(result.monthlyEmi).toBeCloseTo(10746.95, 2);
    expect(result.totalPayment).toBeCloseTo(644817.01, 2);
    expect(result.totalInterest).toBeCloseTo(144817.01, 2);
    expect(result.principalPercent + result.interestPercent).toBeCloseTo(100, 5);
  });

  it('handles 0% annual interest rate without division by zero', () => {
    const result = calculateEmi(120_000, 0, 12);

    expect(result.monthlyEmi).toBe(10_000);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(120_000);
    expect(result.principalPercent).toBe(100);
    expect(result.interestPercent).toBe(0);
  });

  it('handles a 1-month tenure accurately', () => {
    const result = calculateEmi(10_000, 12, 1);

    expect(result.monthlyEmi).toBeCloseTo(10_100, 2);
    expect(result.totalInterest).toBeCloseTo(100, 2);
  });

  it('throws RangeError for out-of-domain arguments', () => {
    expect(() => calculateEmi(0, 10, 12)).toThrow(RangeError);
    expect(() => calculateEmi(10_000, -1, 12)).toThrow(RangeError);
    expect(() => calculateEmi(10_000, 10, 0)).toThrow(RangeError);
    expect(() => calculateEmi(10_000, 10, 12.5)).toThrow(RangeError);
  });
});

describe('validateEmiInputs', () => {
  it('accepts valid year and month inputs', () => {
    const yearly = validateEmiInputs({
      amount: '500000',
      annualRate: '10.5',
      tenure: '5',
      tenureUnit: 'years',
    });
    expect(yearly.valid).toBe(true);
    expect(yearly.values).toEqual({
      amount: 500_000,
      annualRate: 10.5,
      tenureMonths: 60,
    });

    const halfYear = validateEmiInputs({
      amount: '100000',
      annualRate: '0',
      tenure: '1.5',
      tenureUnit: 'years',
    });
    expect(halfYear.valid).toBe(true);
    expect(halfYear.values?.tenureMonths).toBe(18);
  });

  it('rejects empty and non-numeric inputs', () => {
    const res = validateEmiInputs({
      amount: '   ',
      annualRate: 'abc',
      tenure: '',
      tenureUnit: 'years',
    });

    expect(res.valid).toBe(false);
    expect(res.errors.amount).toBe('Enter a loan amount.');
    expect(res.errors.annualRate).toBe('Interest rate must be a valid number.');
    expect(res.errors.tenure).toBe('Enter a loan tenure.');
  });

  it('enforces min and max limits on amount, rate, and tenure', () => {
    const low = validateEmiInputs({
      amount: '500',
      annualRate: '-2',
      tenure: '0',
      tenureUnit: 'months',
    });
    expect(low.valid).toBe(false);
    expect(low.errors.amount).toContain('Minimum loan amount');
    expect(low.errors.annualRate).toBe('Interest rate cannot be negative.');
    expect(low.errors.tenure).toBe('Tenure must be greater than zero.');

    const high = validateEmiInputs({
      amount: String(EMI_LIMITS.amount.max + 1),
      annualRate: String(EMI_LIMITS.annualRate.max + 0.5),
      tenure: '31',
      tenureUnit: 'years',
    });
    expect(high.valid).toBe(false);
    expect(high.errors.amount).toContain('Maximum loan amount');
    expect(high.errors.annualRate).toContain('cannot exceed');
    expect(high.errors.tenure).toContain('Maximum tenure');
  });

  it('rejects fractional months and non-exact year conversions', () => {
    const fracMonths = validateEmiInputs({
      amount: '100000',
      annualRate: '8',
      tenure: '12.5',
      tenureUnit: 'months',
    });
    expect(fracMonths.valid).toBe(false);
    expect(fracMonths.errors.tenure).toBe('Enter a whole number of months.');

    const unevenYears = validateEmiInputs({
      amount: '100000',
      annualRate: '8',
      tenure: '1.33',
      tenureUnit: 'years',
    });
    expect(unevenYears.valid).toBe(false);
    expect(unevenYears.errors.tenure).toContain('whole months');
  });
});
