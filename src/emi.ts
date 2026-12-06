export type TenureUnit = 'years' | 'months';

export interface EmiRawInputs {
  amount: string;
  annualRate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export interface EmiValidationErrors {
  amount?: string;
  annualRate?: string;
  tenure?: string;
}

export interface ValidatedEmiInputs {
  amount: number;
  annualRate: number;
  tenureMonths: number;
}

export interface EmiResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  principal: number;
  tenureMonths: number;
  principalPercent: number;
  interestPercent: number;
}

export const EMI_LIMITS = {
  amount: {
    min: 1_000,
    max: 100_000_000,
    sliderMax: 10_000_000,
    step: 1_000,
    defaultValue: 500_000,
  },
  annualRate: {
    min: 0,
    max: 50,
    step: 0.1,
    defaultValue: 10.5,
  },
  tenure: {
    minMonths: 1,
    maxMonths: 360,
    minYears: 1,
    maxYears: 30,
    defaultYears: 5,
  },
} as const;

export const DEFAULT_EMI_INPUTS: EmiRawInputs = {
  amount: String(EMI_LIMITS.amount.defaultValue),
  annualRate: String(EMI_LIMITS.annualRate.defaultValue),
  tenure: String(EMI_LIMITS.tenure.defaultYears),
  tenureUnit: 'years',
};

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value: number, showDecimals = false): string {
  if (!Number.isFinite(value)) return '—';
  return showDecimals ? inrDecimalFormatter.format(value) : inrFormatter.format(Math.round(value));
}

function parseFiniteNumber(raw: string): { value: number } | { error: 'required' | 'nan' } {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { error: 'required' };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { error: 'nan' };
  }
  return { value: parsed };
}

/**
 * Validates raw user inputs for loan amount, annual interest rate, and tenure.
 * Returns field-level errors and, when valid, normalized numeric values.
 */
export function validateEmiInputs(inputs: EmiRawInputs): {
  valid: boolean;
  errors: EmiValidationErrors;
  values: ValidatedEmiInputs | null;
} {
  const errors: EmiValidationErrors = {};

  let validAmount: number | null = null;
  const parsedAmount = parseFiniteNumber(inputs.amount);
  if ('error' in parsedAmount) {
    errors.amount =
      parsedAmount.error === 'required'
        ? 'Enter a loan amount.'
        : 'Loan amount must be a valid number.';
  } else if (parsedAmount.value <= 0) {
    errors.amount = 'Loan amount must be greater than zero.';
  } else if (parsedAmount.value < EMI_LIMITS.amount.min) {
    errors.amount = `Minimum loan amount is ${formatCurrency(EMI_LIMITS.amount.min)}.`;
  } else if (parsedAmount.value > EMI_LIMITS.amount.max) {
    errors.amount = `Maximum loan amount is ${formatCurrency(EMI_LIMITS.amount.max)}.`;
  } else {
    validAmount = parsedAmount.value;
  }

  let validRate: number | null = null;
  const parsedRate = parseFiniteNumber(inputs.annualRate);
  if ('error' in parsedRate) {
    errors.annualRate =
      parsedRate.error === 'required'
        ? 'Enter an interest rate.'
        : 'Interest rate must be a valid number.';
  } else if (parsedRate.value < EMI_LIMITS.annualRate.min) {
    errors.annualRate = 'Interest rate cannot be negative.';
  } else if (parsedRate.value > EMI_LIMITS.annualRate.max) {
    errors.annualRate = `Interest rate cannot exceed ${EMI_LIMITS.annualRate.max}% p.a.`;
  } else {
    validRate = parsedRate.value;
  }

  let validMonths: number | null = null;
  const parsedTenure = parseFiniteNumber(inputs.tenure);
  if ('error' in parsedTenure) {
    errors.tenure =
      parsedTenure.error === 'required'
        ? 'Enter a loan tenure.'
        : 'Tenure must be a valid number.';
  } else if (parsedTenure.value <= 0) {
    errors.tenure = 'Tenure must be greater than zero.';
  } else if (inputs.tenureUnit === 'months') {
    if (!Number.isInteger(parsedTenure.value)) {
      errors.tenure = 'Enter a whole number of months.';
    } else if (parsedTenure.value > EMI_LIMITS.tenure.maxMonths) {
      errors.tenure = `Maximum tenure is ${EMI_LIMITS.tenure.maxMonths} months (${EMI_LIMITS.tenure.maxYears} years).`;
    } else {
      validMonths = parsedTenure.value;
    }
  } else {
    const rawMonths = parsedTenure.value * 12;
    const roundedMonths = Math.round(rawMonths);
    if (Math.abs(rawMonths - roundedMonths) > 1e-6) {
      errors.tenure = 'Enter years that convert to whole months (e.g. 1, 1.5, 5).';
    } else if (roundedMonths < EMI_LIMITS.tenure.minMonths) {
      errors.tenure = 'Minimum tenure is 1 month.';
    } else if (roundedMonths > EMI_LIMITS.tenure.maxMonths) {
      errors.tenure = `Maximum tenure is ${EMI_LIMITS.tenure.maxYears} years (${EMI_LIMITS.tenure.maxMonths} months).`;
    } else {
      validMonths = roundedMonths;
    }
  }

  const hasErrors = Object.keys(errors).length > 0;
  if (hasErrors || validAmount === null || validRate === null || validMonths === null) {
    return { valid: false, errors, values: null };
  }

  return {
    valid: true,
    errors,
    values: {
      amount: validAmount,
      annualRate: validRate,
      tenureMonths: validMonths,
    },
  };
}

/**
 * Calculates monthly EMI, total interest payable, and total payment.
 * Handles the 0% annual interest rate edge case without division by zero.
 */
export function calculateEmi(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
): EmiResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new RangeError('Principal must be a finite number greater than 0.');
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0) {
    throw new RangeError('Annual interest rate must be a finite number >= 0.');
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths < 1) {
    throw new RangeError('Tenure must be an integer >= 1 month.');
  }

  let monthlyEmi: number;
  if (annualRatePercent === 0) {
    monthlyEmi = principal / tenureMonths;
  } else {
    const monthlyRate = annualRatePercent / 12 / 100;
    const compoundFactor = Math.pow(1 + monthlyRate, tenureMonths);
    monthlyEmi = (principal * monthlyRate * compoundFactor) / (compoundFactor - 1);
  }

  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayment - principal);
  const principalPercent = totalPayment > 0 ? (principal / totalPayment) * 100 : 100;
  const interestPercent = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    principal,
    tenureMonths,
    principalPercent,
    interestPercent,
  };
}

export function clampNumber(raw: string, min: number, max: number, fallback: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function convertTenureOnUnitChange(
  rawTenure: string,
  fromUnit: TenureUnit,
  toUnit: TenureUnit
): string {
  if (fromUnit === toUnit) return rawTenure;
  const numeric = Number(rawTenure.trim());
  if (!Number.isFinite(numeric) || numeric <= 0) return rawTenure;

  if (toUnit === 'months') {
    const months = Math.round(numeric * 12);
    return String(Math.min(EMI_LIMITS.tenure.maxMonths, Math.max(EMI_LIMITS.tenure.minMonths, months)));
  }

  const cleanYears =
    numeric % 6 === 0
      ? numeric / 12
      : Math.min(EMI_LIMITS.tenure.maxYears, Math.max(1, Math.round(numeric / 12)));
  return String(cleanYears);
}

export interface EmiDefaultOptions {
  defaultAmount?: number;
  defaultAnnualRate?: number;
  defaultTenure?: number;
  defaultTenureUnit?: TenureUnit;
}

export function buildInitialEmiInputs(options: EmiDefaultOptions): EmiRawInputs {
  return {
    amount: options.defaultAmount !== undefined ? String(options.defaultAmount) : DEFAULT_EMI_INPUTS.amount,
    annualRate:
      options.defaultAnnualRate !== undefined
        ? String(options.defaultAnnualRate)
        : DEFAULT_EMI_INPUTS.annualRate,
    tenure: options.defaultTenure !== undefined ? String(options.defaultTenure) : DEFAULT_EMI_INPUTS.tenure,
    tenureUnit: options.defaultTenureUnit ?? DEFAULT_EMI_INPUTS.tenureUnit,
  };
}
