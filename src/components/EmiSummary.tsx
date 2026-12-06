import { formatCurrency, type EmiResult } from '../emi';

export interface EmiSummaryProps {
  result: EmiResult | null;
}

export function EmiSummary({ result }: EmiSummaryProps) {
  const installmentLabel = result
    ? `for ${result.tenureMonths} monthly ${result.tenureMonths === 1 ? 'installment' : 'installments'}`
    : 'Fix highlighted fields to calculate';

  return (
    <aside className="emi-calc__summary" aria-live="polite" aria-label="EMI Summary">
      <div className="emi-calc__hero">
        <div className="emi-calc__hero-label">Monthly EMI</div>
        <div className="emi-calc__hero-value" data-testid="monthly-emi">
          {result ? formatCurrency(result.monthlyEmi) : '—'}
        </div>
        <div className="emi-calc__hero-sub">{installmentLabel}</div>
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
            <div className="emi-calc__bar-principal" style={{ width: `${result.principalPercent}%` }} />
            <div className="emi-calc__bar-interest" style={{ width: `${result.interestPercent}%` }} />
          </div>
          <div className="emi-calc__bar-caption">
            <span>Principal {result.principalPercent.toFixed(1)}%</span>
            <span>Interest {result.interestPercent.toFixed(1)}%</span>
          </div>
        </div>
      )}
    </aside>
  );
}
