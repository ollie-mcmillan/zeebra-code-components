import "./App.css";
import "./zeebra-template.css";
import PaymentCostComparator from "./components/PaymentCostComparator";
import CurrencyConverter from "./components/CurrencyConverter";

function App() {
  return (
    <main className="app-shell">
      <div className="demo-column">
        <header style={{
          textAlign: 'center',
          marginBottom: '48px',
          paddingBottom: '32px',
          borderBottom: '2px solid #e0e0e0'
        }}>
          <h1 style={{
            fontSize: '48px',
            fontWeight: '700',
            margin: '0 0 12px 0',
            background: 'linear-gradient(135deg, #0066ff 0%, #00a3ff 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            Zeebra Code Components
          </h1>
          <p style={{
            fontSize: '18px',
            color: '#666',
            margin: '0'
          }}>
            Preview of Webflow Code Components for Zeebra Payments Platform
          </p>
        </header>

        <section style={{ marginBottom: '64px' }}>
          <PaymentCostComparator
            title="Compare Payment Processing Costs"
            subtitle="See how much you could save with Zeebra"
            monthlyVolume={50000}
            averageTransaction={100}
            showAnnualSavings={true}
          />
        </section>

        <section>
          <CurrencyConverter
            title="Currency Converter"
            defaultFromCurrency="USD"
            defaultToCurrency="EUR"
            showSwapButton={true}
          />
        </section>
      </div>
    </main>
  );
}

export default App;
