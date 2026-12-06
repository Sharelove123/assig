import { EmiCalculator } from './components/EmiCalculator';
import './App.css';

export function App() {
  return (
    <main className="app-shell">
      <div className="app-container">
        <EmiCalculator />
        <p className="app-footnote">
          Available both as a React component (<code>&lt;EmiCalculator /&gt;</code>) and as an
          encapsulated Web Component (<code>&lt;emi-calculator&gt;</code>).
        </p>
      </div>
    </main>
  );
}

export default App;
