import { useId } from 'react';
import {
  EMI_LIMITS,
  formatCurrency,
  type EmiRawInputs,
  type EmiValidationErrors,
  type TenureUnit,
} from '../emi';
import { RangeField } from './RangeField';

export interface EmiInputsProps {
  inputs: EmiRawInputs;
  errors: EmiValidationErrors;
  onFieldChange: (field: 'amount' | 'annualRate' | 'tenure', value: string) => void;
  onUnitChange: (unit: TenureUnit) => void;
}

export function EmiInputs({ inputs, errors, onFieldChange, onUnitChange }: EmiInputsProps) {
  const baseId = useId();
  const isYears = inputs.tenureUnit === 'years';
  const tenureMin = isYears ? EMI_LIMITS.tenure.minYears : EMI_LIMITS.tenure.minMonths;
  const tenureMax = isYears ? EMI_LIMITS.tenure.maxYears : EMI_LIMITS.tenure.maxMonths;

  const unitToggle = (
    <div className="emi-calc__unit-toggle" role="group" aria-label="Tenure unit">
      {(['years', 'months'] as const).map((unit) => (
        <button
          key={unit}
          type="button"
          onClick={() => onUnitChange(unit)}
          aria-pressed={inputs.tenureUnit === unit}
          className={`emi-calc__unit-btn${inputs.tenureUnit === unit ? ' emi-calc__unit-btn--active' : ''}`}
        >
          {unit === 'years' ? 'Yr' : 'Mo'}
        </button>
      ))}
    </div>
  );

  return (
    <div className="emi-calc__inputs">
      <RangeField
        id={`${baseId}-amount`}
        label="Loan Amount"
        sliderLabel="Loan Amount Slider"
        value={inputs.amount}
        onChange={(v) => onFieldChange('amount', v)}
        min={EMI_LIMITS.amount.min}
        max={EMI_LIMITS.amount.max}
        sliderMax={EMI_LIMITS.amount.sliderMax}
        step={EMI_LIMITS.amount.step}
        minHint={formatCurrency(EMI_LIMITS.amount.min)}
        maxHint={formatCurrency(EMI_LIMITS.amount.sliderMax)}
        prefix="₹"
        error={errors.amount}
        fallbackValue={EMI_LIMITS.amount.defaultValue}
      />
      <RangeField
        id={`${baseId}-rate`}
        label="Interest Rate (p.a.)"
        sliderLabel="Interest Rate Slider"
        value={inputs.annualRate}
        onChange={(v) => onFieldChange('annualRate', v)}
        min={EMI_LIMITS.annualRate.min}
        max={EMI_LIMITS.annualRate.max}
        step={EMI_LIMITS.annualRate.step}
        minHint={`${EMI_LIMITS.annualRate.min}%`}
        maxHint={`${EMI_LIMITS.annualRate.max}%`}
        suffix="%"
        error={errors.annualRate}
        fallbackValue={EMI_LIMITS.annualRate.defaultValue}
      />
      <RangeField
        id={`${baseId}-tenure`}
        label="Loan Tenure"
        sliderLabel="Loan Tenure Slider"
        value={inputs.tenure}
        onChange={(v) => onFieldChange('tenure', v)}
        min={tenureMin}
        max={tenureMax}
        step={1}
        minHint={`${tenureMin} ${isYears ? 'yr' : 'mo'}`}
        maxHint={`${tenureMax} ${isYears ? 'yrs' : 'mos'}`}
        error={errors.tenure}
        fallbackValue={isYears ? EMI_LIMITS.tenure.defaultYears : EMI_LIMITS.tenure.defaultYears * 12}
        unitControl={unitToggle}
      />
    </div>
  );
}
