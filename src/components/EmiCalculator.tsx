import { useEffect, useMemo, useState } from 'react';
import {
  buildInitialEmiInputs,
  calculateEmi,
  convertTenureOnUnitChange,
  validateEmiInputs,
  type EmiDefaultOptions,
  type EmiRawInputs,
  type EmiResult,
  type TenureUnit,
} from '../emi';
import { EmiInputs } from './EmiInputs';
import { EmiSummary } from './EmiSummary';
import './EmiCalculator.css';

export interface EmiCalculatorProps extends EmiDefaultOptions {
  title?: string;
  subtitle?: string;
  onResultChange?: (result: EmiResult | null) => void;
}

export function EmiCalculator(props: EmiCalculatorProps) {
  const {
    title = 'Loan EMI Calculator',
    subtitle = 'Estimate your monthly installment and total interest payable.',
    onResultChange,
  } = props;

  const [inputs, setInputs] = useState<EmiRawInputs>(() => buildInitialEmiInputs(props));
  const validation = useMemo(() => validateEmiInputs(inputs), [inputs]);

  const result = useMemo<EmiResult | null>(() => {
    if (!validation.valid || !validation.values) return null;
    return calculateEmi(
      validation.values.amount,
      validation.values.annualRate,
      validation.values.tenureMonths
    );
  }, [validation]);

  useEffect(() => {
    onResultChange?.(result);
  }, [result, onResultChange]);

  const handleFieldChange = (field: 'amount' | 'annualRate' | 'tenure', value: string) =>
    setInputs((prev) => ({ ...prev, [field]: value }));

  const handleUnitChange = (nextUnit: TenureUnit) =>
    setInputs((prev) => ({
      ...prev,
      tenure: convertTenureOnUnitChange(prev.tenure, prev.tenureUnit, nextUnit),
      tenureUnit: nextUnit,
    }));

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
          onClick={() => setInputs(buildInitialEmiInputs(props))}
          aria-label="Reset calculator to default values"
        >
          Reset
        </button>
      </header>
      <div className="emi-calc__grid">
        <EmiInputs
          inputs={inputs}
          errors={validation.errors}
          onFieldChange={handleFieldChange}
          onUnitChange={handleUnitChange}
        />
        <EmiSummary result={result} />
      </div>
    </section>
  );
}
