# Loan EMI Calculator

A responsive loan EMI calculator built with **React + TypeScript** (scaffolded with Vite) and packaged as both a reusable React component (`<EmiCalculator />`) and a Shadow DOM-encapsulated Web Component (`<emi-calculator>`).

## Features

- **Inputs with synchronized sliders**:
  - **Loan Amount (₹)**: `₹1,000` to `₹10,00,00,000`
  - **Annual Interest Rate (% p.a.)**: `0%` to `50%` (handles `0%` interest cleanly without division by zero)
  - **Loan Tenure**: `1–30` years or `1–360` months with automatic unit conversion (`Yr` / `Mo`)
- **Real-time input validation**:
  - Rejects empty, non-numeric, negative, or out-of-range values and fractional month counts.
  - Marks invalid fields with accessible `aria-invalid` / `role="alert"` messages and clears calculated results instead of showing `NaN`.
- **Outputs**:
  - **Monthly EMI**
  - **Total Interest Payable**
  - **Principal Amount**, **Total Payable**, and a visual **Principal vs. Interest** ratio bar

## EMI Formula

For principal $P$, monthly interest rate $r = \frac{R}{12 \times 100}$, and tenure $n$ months:

- When $R > 0$:
  $$\text{EMI} = \frac{P \cdot r \cdot (1 + r)^n}{(1 + r)^n - 1}$$
- When $R = 0$:
  $$\text{EMI} = \frac{P}{n}$$
- $\text{Total Payable} = \text{EMI} \times n$
- $\text{Total Interest} = \text{Total Payable} - P$

## Getting Started

```bash
npm install
npm run dev
```

### Run Tests, Lint & Production Build

```bash
npm test
npm run lint
npm run build
```

## Usage

### As a React Component

```tsx
import { EmiCalculator } from './components/EmiCalculator';

<EmiCalculator
  defaultAmount={500000}
  defaultAnnualRate={10.5}
  defaultTenure={5}
  defaultTenureUnit="years"
  onResultChange={(result) => console.log(result)}
/>;
```

### As a Web Component (`<emi-calculator>`)

`registerEmiCalculator()` (called in `src/main.tsx`) registers `<emi-calculator>` with an open Shadow DOM so host styles do not leak in or out:

```html
<emi-calculator amount="500000" rate="10.5" tenure="5" unit="years"></emi-calculator>
```

It also dispatches a bubbling, composed `emi-change` `CustomEvent` containing the current `EmiResult | null` in `event.detail`.

## Project Structure

```text
src/
├── emi.ts                         # Pure EMI calculation, formatting, and input validation
├── emi.test.ts                    # Unit tests for formula, edge cases, and validation
├── web-component.tsx              # <emi-calculator> Custom Element wrapper (Shadow DOM)
├── components/
│   ├── EmiCalculator.tsx          # Stateful EMI calculator container
│   ├── EmiInputs.tsx              # Amount, rate, and tenure input fields
│   ├── RangeField.tsx             # Reusable numeric + range slider field
│   ├── EmiSummary.tsx             # Monthly EMI, total interest, and breakdown bar
│   ├── EmiCalculator.css          # Scoped styles (also inlined into Shadow DOM)
│   └── EmiCalculator.test.tsx     # Component & Web Component integration tests
├── App.tsx                        # Demo host page
└── main.tsx                       # App mount & custom element registration
```
# assig
