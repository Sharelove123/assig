import { createRoot, type Root } from 'react-dom/client';
import { EmiCalculator } from './components/EmiCalculator';
import calculatorStyles from './components/EmiCalculator.css?inline';
import type { EmiResult, TenureUnit } from './emi';

export const EMI_CALCULATOR_TAG = 'emi-calculator';

const SHADOW_HOST_STYLES = `
:host {
  display: block;
  width: 100%;
}
`;

function parseOptionalNumber(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === '') return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseOptionalUnit(raw: string | null): TenureUnit | undefined {
  if (raw === 'years' || raw === 'months') return raw;
  return undefined;
}

/**
 * Custom Element wrapper (<emi-calculator>) that renders the React EmiCalculator
 * inside an open Shadow DOM root for drop-in use in any HTML page or framework.
 */
export class EmiCalculatorElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['amount', 'rate', 'tenure', 'unit', 'title', 'subtitle'];
  }

  private root: Root | null = null;
  private mountPoint: HTMLDivElement | null = null;

  connectedCallback(): void {
    if (!this.shadowRoot) {
      const shadow = this.attachShadow({ mode: 'open' });

      const styleEl = document.createElement('style');
      styleEl.textContent = `${SHADOW_HOST_STYLES}\n${calculatorStyles}`;

      const container = document.createElement('div');
      shadow.append(styleEl, container);
      this.mountPoint = container;
    }

    if (!this.root && this.mountPoint) {
      this.root = createRoot(this.mountPoint);
    }

    this.render();
  }

  attributeChangedCallback(): void {
    this.render();
  }

  disconnectedCallback(): void {
    this.root?.unmount();
    this.root = null;
  }

  private handleResultChange = (result: EmiResult | null): void => {
    this.dispatchEvent(
      new CustomEvent<EmiResult | null>('emi-change', {
        detail: result,
        bubbles: true,
        composed: true,
      })
    );
  };

  private render(): void {
    if (!this.root) return;

    const amount = parseOptionalNumber(this.getAttribute('amount'));
    const rate = parseOptionalNumber(this.getAttribute('rate'));
    const tenure = parseOptionalNumber(this.getAttribute('tenure'));
    const unit = parseOptionalUnit(this.getAttribute('unit'));
    const defaultsKey = `${amount ?? ''}|${rate ?? ''}|${tenure ?? ''}|${unit ?? ''}`;

    this.root.render(
      <EmiCalculator
        key={defaultsKey}
        defaultAmount={amount}
        defaultAnnualRate={rate}
        defaultTenure={tenure}
        defaultTenureUnit={unit}
        title={this.getAttribute('title') ?? undefined}
        subtitle={this.getAttribute('subtitle') ?? undefined}
        onResultChange={this.handleResultChange}
      />
    );
  }
}

export function registerEmiCalculator(tagName: string = EMI_CALCULATOR_TAG): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, EmiCalculatorElement);
  }
}
