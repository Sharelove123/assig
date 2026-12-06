import type { ReactNode } from 'react';
import { clampNumber } from '../emi';

export interface RangeFieldProps {
  id: string;
  label: string;
  sliderLabel: string;
  value: string;
  onChange: (value: string) => void;
  min: number;
  max: number;
  sliderMax?: number;
  step: number;
  minHint: string;
  maxHint: string;
  prefix?: string;
  suffix?: string;
  error?: string;
  fallbackValue: number;
  unitControl?: ReactNode;
}

export function RangeField({
  id,
  label,
  sliderLabel,
  value,
  onChange,
  min,
  max,
  sliderMax = max,
  step,
  minHint,
  maxHint,
  prefix,
  suffix,
  error,
  fallbackValue,
  unitControl,
}: RangeFieldProps) {
  const errorId = `${id}-error`;
  const sliderValue = clampNumber(value, min, sliderMax, fallbackValue);
  const inputClasses = [
    'emi-calc__input',
    prefix ? 'emi-calc__input--with-prefix' : '',
    suffix ? 'emi-calc__input--with-suffix' : '',
    error ? 'emi-calc__input--error' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="emi-calc__field">
      <div className="emi-calc__label-row">
        <label className="emi-calc__label" htmlFor={id}>
          {label}
        </label>
      </div>
      <div className="emi-calc__input-group">
        <div className="emi-calc__input-wrap">
          {prefix && (
            <span className="emi-calc__affix emi-calc__affix--prefix" aria-hidden="true">
              {prefix}
            </span>
          )}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={inputClasses}
          />
          {suffix && (
            <span className="emi-calc__affix emi-calc__affix--suffix" aria-hidden="true">
              {suffix}
            </span>
          )}
        </div>
        {unitControl}
      </div>
      <input
        type="range"
        aria-label={sliderLabel}
        min={min}
        max={sliderMax}
        step={step}
        value={sliderValue}
        onChange={(e) => onChange(e.target.value)}
        className="emi-calc__slider"
      />
      <div className="emi-calc__range-hints">
        <span>{minHint}</span>
        <span>{maxHint}</span>
      </div>
      {error && (
        <p id={errorId} className="emi-calc__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
