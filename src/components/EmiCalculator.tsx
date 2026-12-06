import { useEffect, useId, useMemo, useState } from 'react';
import {
  calculateEmi,
  DEFAULT_EMI_INPUTS,
  EMI_LIMITS,
  formatCurrency,
  validateEmiInputs,
  type EmiRawInputs,
  type EmiResult,
  type TenureUnit,
} from '../emi';
import './EmiCalculator.css';

export interface EmiCalculatorProps {
  defaultAmount?: number;
  defaultAnnualRate?: number;
  defaultTenure?: number;
  defaultTenureUnit?: TenureUnit;
  title?: string;
  subtitle?: string;
  onResultChange?: (result: EmiResult | null) => void;
}

function buildInitialInputs(props: EmiCalculatorProps): EmiRawInputs {
  return {
    amount:
      props.defaultAmount !== undefined
        ? String(props.defaultAmount)
        : DEFAULT_EMI_INPUTS.amount,
    annualRate:
      props.defaultAnnualRate !== undefined
        ? String(props.defaultAnnualRate)
        : DEFAULT_EMI_INPUTS.annualRate,
    tenure:
      props.defaultTenure !== undefined
        ? String(props.defaultTenure)
        : DEFAULT_EMI_INPUTS.tenure,
    tenureUnit: props.defaultTenureUnit ?? DEFAULT_EMI_INPUTS.tenureUnit,
  };
}

export function EmiCalculator(props: EmiCalculatorProps) {
  const {
    title = 'Loan EMI Calculator',
    subtitle = 'Estimate your monthly installment and total interest payable.',
    onResultChange,
  } = props;

  const baseId = useId();
  const amountId = `${baseId}-amount`;
  const amountErrorId = `${baseId}-amount-error`;
  const rateId = `${baseId}-rate`;
  const rateErrorId = `${baseId}-rate-error`;
  const tenureId = `${baseId}-tenure`;
  const tenureErrorId = `${baseId}-tenure-error`;

  const [inputs, setInputs] = useState<EmiRawInputs>(() => buildInitialInputs(props));

  const validation = useMemo(() => validateEmiInputs(inputs), [inputs]);

  const result = useMemo<EmiResult | null>(() => {
    if (!validation.valid || !validation.values) {
      return null;
    }
    return calculateEmi(
      validation.values.amount,
      validation.values.annualRate,
      validation.values.tenureMonths
    );
  }, [validation]);

  useEffect(() => {
    onResultChange?.(result);
  }, [result, onResultChange]);

  const handleFieldChange = (field: 'amount' | 'annualRate' | 'tenure', value: string) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
  };

  const handleUnitChange = (nextUnit: TenureUnit) => {
    setInputs((prev) => {
      if (prev.tenureUnit === nextUnit) return prev;
      const numericTenure = Number(prev.tenure.trim());
      if (!Number.isFinite(numericTenure) || numericTenure <= 0) {
        return { ...prev, tenureUnit: nextUnit };
      }

      if (nextUnit === 'months') {
        const months = Math.min(
          EMI_LIMITS.tenure.maxMonths,
          Math.max(EMI_LIMITS.tenure.minMonths, Math.round(numericTenure * 12))
        );
        return { ...prev, tenure: String(months), tenureUnit: 'months' };
      }

      const rawYears = numericTenure / 12;
      const cleanYears =
        numericTenure % 6 === 0
          ? rawYears
          : Math.min(EMI_LIMITS.tenure.maxYears, Math.max(1, Math.round(rawYears)));
      return { ...prev, tenure: String(cleanYears), tenureUnit: 'years' };
    });
  };

  const handleReset = () => {
    setInputs(buildInitialInputs(props));
  };

  const parsedAmountNum = Number(inputs.amount);
  const amountSliderValue = Number.isFinite(parsedAmountNum)
    ? Math.min(EMI_LIMITS.amount.sliderMax, Math.max(EMI_LIMITS.amount.min, parsedAmountNum))
    : EMI_LIMITS.amount.defaultValue;

  const parsedRateNum = Number(inputs.annualRate);
  const rateSliderValue = Number.isFinite(parsedRateNum)
    ? Math.min(EMI_LIMITS.annualRate.max, Math.max(EMI_LIMITS.annualRate.min, parsedRateNum))
    : EMI_LIMITS.annualRate.defaultValue;

  const tenureSliderMin =
    inputs.tenureUnit === 'years' ? EMI_LIMITS.tenure.minYears : EMI_LIMITS.tenure.minMonths;
  const tenureSliderMax =
    inputs.tenureUnit === 'years' ? EMI_LIMITS.tenure.maxYears : EMI_LIMITS.tenure.maxMonths;
  const parsedTenureNum = Number(inputs.tenure);
  const tenureSliderValue = Number.isFinite(parsedTenureNum)
    ? Math.min(tenureSliderMax, Math.max(tenureSliderMin, parsedTenureNum))
    : inputs.tenureUnit === 'years'
      ? EMI_LIMITS.tenure.defaultYears
      : EMI_LIMITS.tenure.defaultYears * 12;

  return (
    <section className="emi-calc" aria-label="Loan EMI Calculator">
      <header className="emi-calc__header">
        <div>
          <h2 className="emi-calc__title">{title}</h2>
          <p className="emi-calc__subtitle">{subtitle}</p>
        </div>
        <button
          type="button"
          className="emi-calc__reset"
          onClick={handleReset}
          aria-label="Reset calculator to default values"
        >
          Reset
        </button>
      </header>

      <div className="emi-calc__grid">
        <div className="emi-calc__inputs">
          <div className="emi-calc__field">
            <div className="emi-calc__label-row">
              <label className="emi-calc__label" htmlFor={amountId}>
                Loan Amount
              </label>
            </div>
            <div className="emi-calc__input-wrap">
              <span className="emi-calc__affix emi-calc__affix--prefix" aria-hidden="true">
                ₹
              </span>
              <input
                id={amountId}
                type="number"
                inputMode="decimal"
                min={EMI_LIMITS.amount.min}
                max={EMI_LIMITS.amount.max}
                step={EMI_LIMITS.amount.step}
                value={inputs.amount}
                onChange={(e) => handleFieldChange('amount', e.target.value)}
                aria-invalid={Boolean(validation.errors.amount)}
                aria-describedby={validation.errors.amount ? amountErrorId : undefined}
                className={`emi-calc__input emi-calc__input--with-prefix${
                  validation.errors.amount ? ' emi-calc__input--error' : ''
                }`}
              />
            </div>
            <input
              type="range"
              aria-label="Loan Amount Slider"
              min={EMI_LIMITS.amount.min}
              max={EMI_LIMITS.amount.sliderMax}
              step={EMI_LIMITS.amount.step}
              value={amountSliderValue}
              onChange={(e) => handleFieldChange('amount', e.target.value)}
              className="emi-calc__slider"
            />
            <div className="emi-calc__range-hints">
              <span>{formatCurrency(EMI_LIMITS.amount.min)}</span>
              <span>{formatCurrency(EMI_LIMITS.amount.sliderMax)}</span>
            </div>
            {validation.errors.amount && (
              <p id={amountErrorId} className="emi-calc__error" role="alert">
                {validation.errors.amount}
              </p>
            )}
          </div>

          <div className="emi-calc__field">
            <div className="emi-calc__label-row">
              <label className="emi-calc__label" htmlFor={rateId}>
                Interest Rate (p.a.)
              </label>
            </div>
            <div className="emi-calc__input-wrap">
              <input
                id={rateId}
                type="number"
                inputMode="decimal"
                min={EMI_LIMITS.annualRate.min}
                max={EMI_LIMITS.annualRate.max}
                step={EMI_LIMITS.annualRate.step}
                value={inputs.annualRate}
                onChange={(e) => handleFieldChange('annualRate', e.target.value)}
                aria-invalid={Boolean(validation.errors.annualRate)}
                aria-describedby={validation.errors.annualRate ? rateErrorId : undefined}
                className={`emi-calc__input emi-calc__input--with-suffix${
                  validation.errors.annualRate ? ' emi-calc__input--error' : ''
                }`}
              />
              <span className="emi-calc__affix emi-calc__affix--suffix" aria-hidden="true">
                %
              </span>
            </div>
            <input
              type="range"
              aria-label="Interest Rate Slider"
              min={EMI_LIMITS.annualRate.min}
              max={EMI_LIMITS.annualRate.max}
              step={EMI_LIMITS.annualRate.step}
              value={rateSliderValue}
              onChange={(e) => handleFieldChange('annualRate', e.target.value)}
              className="emi-calc__slider"
            />
            <div className="emi-calc__range-hints">
              <span>{EMI_LIMITS.annualRate.min}%</span>
              <span>{EMI_LIMITS.annualRate.max}%</span>
            </div>
            {validation.errors.annualRate && (
              <p id={rateErrorId} className="emi-calc__error" role="alert">
                {validation.errors.annualRate}
              </p>
            )}
          </div>

          <div className="emi-calc__field">
            <div className="emi-calc__label-row">
              <label className="emi-calc__label" htmlFor={tenureId}>
                Loan Tenure
              </label>
            </div>
            <div className="emi-calc__input-group">
              <div className="emi-calc__input-wrap">
                <input
                  id={tenureId}
                  type="number"
                  inputMode="decimal"
                  min={tenureSliderMin}
                  max={tenureSliderMax}
                  step={1}
                  value={inputs.tenure}
                  onChange={(e) => handleFieldChange('tenure', e.target.value)}
                  aria-invalid={Boolean(validation.errors.tenure)}
                  aria-describedby={validation.errors.tenure ? tenureErrorId : undefined}
                  className={`emi-calc__input${
                    validation.errors.tenure ? ' emi-calc__input--error' : ''
                  }`}
                />
              </div>
              <div className="emi-calc__unit-toggle" role="group" aria-label="Tenure unit">
                <button
                  type="button"
                  onClick={() => handleUnitChange('years')}
                  aria-pressed={inputs.tenureUnit === 'years'}
                  className={`emi-calc__unit-btn${
                    inputs.tenureUnit === 'years' ? ' emi-calc__unit-btn--active' : ''
                  }`}
                >
                  Yr
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitChange('months')}
                  aria-pressed={inputs.tenureUnit === 'months'}
                  className={`emi-calc__unit-btn${
                    inputs.tenureUnit === 'months' ? ' emi-calc__unit-btn--active' : ''
                  }`}
                >
                  Mo
                </button>
              </div>
            </div>
            <input
              type="range"
              aria-label="Loan Tenure Slider"
              min={tenureSliderMin}
              max={tenureSliderMax}
              step={1}
              value={tenureSliderValue}
              onChange={(e) => handleFieldChange('tenure', e.target.value)}
              className="emi-calc__slider"
            />
            <div className="emi-calc__range-hints">
              <span>
                {tenureSliderMin} {inputs.tenureUnit === 'years' ? 'yr' : 'mo'}
              </span>
              <span>
                {tenureSliderMax} {inputs.tenureUnit === 'years' ? 'yrs' : 'mos'}
              </span>
            </div>
            {validation.errors.tenure && (
              <p id={tenureErrorId} className="emi-calc__error" role="alert">
                {validation.errors.tenure}
              </p>
            )}
          </div>
        </div>

        <aside className="emi-calc__summary" aria-live="polite" aria-label="EMI Summary">
          <div className="emi-calc__hero">
            <div className="emi-calc__hero-label">Monthly EMI</div>
            <div className="emi-calc__hero-value" data-testid="monthly-emi">
              {result ? formatCurrency(result.monthlyEmi) : '—'}
            </div>
            <div className="emi-calc__hero-sub">
              {result
                ? `for ${result.tenureMonths} monthly ${
                    result.tenureMonths === 1 ? 'installment' : 'installments'
                  }`
                : 'Fix highlighted fields to calculate'}
            </div>
          </div>

          {!result && (
            <p className="emi-calc__invalid-note">
              Please enter valid loan details to view your EMI and interest breakdown.
            </p>
          )}

          <div className="emi-calc__stats">
            <div className="emi-calc__stat">
              <span className="emi-calc__stat-label">
                <span className="emi-calc__dot emi-calc__dot--principal" aria-hidden="true" />
                Principal Amount
              </span>
              <span className="emi-calc__stat-value" data-testid="principal-amount">
                {result ? formatCurrency(result.principal) : '—'}
              </span>
            </div>

            <div className="emi-calc__stat">
              <span className="emi-calc__stat-label">
                <span className="emi-calc__dot emi-calc__dot--interest" aria-hidden="true" />
                Total Interest
              </span>
              <span className="emi-calc__stat-value" data-testid="total-interest">
                {result ? formatCurrency(result.totalInterest) : '—'}
              </span>
            </div>

            <div className="emi-calc__stat emi-calc__stat--total">
              <span className="emi-calc__stat-label">Total Payable</span>
              <span className="emi-calc__stat-value" data-testid="total-payment">
                {result ? formatCurrency(result.totalPayment) : '—'}
              </span>
            </div>
          </div>

          {result && (
            <div>
              <div
                className="emi-calc__bar"
                role="img"
                aria-label={`Principal ${result.principalPercent.toFixed(1)}% and Interest ${result.interestPercent.toFixed(1)}%`}
              >
                <div
                  className="emi-calc__bar-principal"
                  style={{ width: `${result.principalPercent}%` }}
                />
                <div
                  className="emi-calc__bar-interest"
                  style={{ width: `${result.interestPercent}%` }}
                />
              </div>
              <div className="emi-calc__bar-caption">
                <span>Principal {result.principalPercent.toFixed(1)}%</span>
                <span>Interest {result.interestPercent.toFixed(1)}%</span>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
