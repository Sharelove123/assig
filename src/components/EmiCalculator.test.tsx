import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EMI_CALCULATOR_TAG, registerEmiCalculator } from '../web-component';
import { EmiCalculator } from './EmiCalculator';

describe('EmiCalculator', () => {
  it('renders default EMI and total interest breakdown', () => {
    render(<EmiCalculator />);

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹10,747');
    expect(screen.getByTestId('principal-amount')).toHaveTextContent('₹5,00,000');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('₹1,44,817');
    expect(screen.getByTestId('total-payment')).toHaveTextContent('₹6,44,817');
  });

  it('recalculates when inputs change and handles 0% interest', () => {
    render(<EmiCalculator />);

    const amountInput = screen.getByLabelText('Loan Amount');
    const rateInput = screen.getByLabelText('Interest Rate (p.a.)');
    const tenureInput = screen.getByLabelText('Loan Tenure');

    fireEvent.change(amountInput, { target: { value: '120000' } });
    fireEvent.change(rateInput, { target: { value: '0' } });
    fireEvent.change(tenureInput, { target: { value: '1' } });

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹10,000');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('₹0');
    expect(screen.getByTestId('total-payment')).toHaveTextContent('₹1,20,000');
  });

  it('converts tenure when toggling between years and months', () => {
    render(<EmiCalculator />);

    const tenureInput = screen.getByLabelText('Loan Tenure') as HTMLInputElement;
    expect(tenureInput.value).toBe('5');

    fireEvent.click(screen.getByRole('button', { name: 'Mo' }));
    expect(tenureInput.value).toBe('60');
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹10,747');

    fireEvent.change(tenureInput, { target: { value: '18' } });
    fireEvent.click(screen.getByRole('button', { name: 'Yr' }));
    expect(tenureInput.value).toBe('1.5');
  });

  it('shows validation errors and resets outputs to dash when invalid', () => {
    render(<EmiCalculator />);

    const amountInput = screen.getByLabelText('Loan Amount');
    fireEvent.change(amountInput, { target: { value: '-100' } });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Loan amount must be greater than zero.'
    );
    expect(amountInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('—');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('—');

    fireEvent.click(
      screen.getByRole('button', { name: 'Reset calculator to default values' })
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹10,747');
  });
});

describe('<emi-calculator> web component', () => {
  it('registers and renders inside Shadow DOM with initial attributes', async () => {
    registerEmiCalculator();
    expect(customElements.get(EMI_CALCULATOR_TAG)).toBeDefined();

    const el = document.createElement(EMI_CALCULATOR_TAG);
    el.setAttribute('amount', '120000');
    el.setAttribute('rate', '0');
    el.setAttribute('tenure', '12');
    el.setAttribute('unit', 'months');

    act(() => {
      document.body.appendChild(el);
    });

    await waitFor(() => {
      const emiEl = el.shadowRoot?.querySelector('[data-testid="monthly-emi"]');
      expect(emiEl?.textContent).toBe('₹10,000');
    });

    act(() => {
      el.remove();
    });
  });
});
