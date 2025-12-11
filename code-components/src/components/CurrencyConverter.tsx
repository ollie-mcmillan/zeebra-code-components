import React, { useState, useEffect } from 'react';

interface CurrencyConverterProps {
  title?: string;
  defaultFromCurrency?: string;
  defaultToCurrency?: string;
  showSwapButton?: boolean;
}

const CurrencyConverter: React.FC<CurrencyConverterProps> = ({
  title = "Currency Converter",
  defaultFromCurrency = "USD",
  defaultToCurrency = "EUR",
  showSwapButton = true
}) => {
  const [fromCurrency, setFromCurrency] = useState(defaultFromCurrency);
  const [toCurrency, setToCurrency] = useState(defaultToCurrency);
  const [amount, setAmount] = useState<string>("100");
  const [convertedAmount, setConvertedAmount] = useState<number>(0);
  const [exchangeRate, setExchangeRate] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock exchange rates (in a real app, you'd fetch from an API)
  const mockRates: Record<string, Record<string, number>> = {
    USD: { EUR: 0.92, GBP: 0.79, CAD: 1.35, AUD: 1.52, JPY: 149.50 },
    EUR: { USD: 1.09, GBP: 0.86, CAD: 1.47, AUD: 1.65, JPY: 162.50 },
    GBP: { USD: 1.27, EUR: 1.16, CAD: 1.71, AUD: 1.92, JPY: 189.50 },
    CAD: { USD: 0.74, EUR: 0.68, GBP: 0.58, AUD: 1.13, JPY: 110.50 },
    AUD: { USD: 0.66, EUR: 0.61, GBP: 0.52, CAD: 0.88, JPY: 98.50 },
    JPY: { USD: 0.0067, EUR: 0.0062, GBP: 0.0053, CAD: 0.0090, AUD: 0.010 }
  };

  useEffect(() => {
    const convertCurrency = async () => {
      if (!amount || parseFloat(amount) <= 0) {
        setConvertedAmount(0);
        setExchangeRate(0);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 300));

        const rate = mockRates[fromCurrency]?.[toCurrency] || 1;
        const numAmount = parseFloat(amount) || 0;
        const converted = numAmount * rate;

        setExchangeRate(rate);
        setConvertedAmount(converted);
      } catch (err) {
        setError("Failed to fetch exchange rate");
      } finally {
        setLoading(false);
      }
    };

    convertCurrency();
  }, [amount, fromCurrency, toCurrency]);

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const formatCurrency = (value: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const getCurrencySymbol = (currency: string) => {
    const symbols: Record<string, string> = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      CAD: 'C$',
      AUD: 'A$',
      JPY: '¥'
    };
    return symbols[currency] || currency;
  };

  return (
    <div style={{
      padding: 'var(--_components---card--padding)',
      borderRadius: 'var(--_components---card--border-radius)',
      backgroundColor: 'var(--colors--secondary-background)',
      border: `1px solid var(--colors--border)`,
      width: 'auto',
      maxWidth: '100%',
      fontFamily: 'var(--_typography---fonts--primary-font)'
    }}>
      <h3 style={{
        fontSize: 'var(--_typography---h3--font-size)',
        fontWeight: 'var(--_typography---h3--font-weight)',
        lineHeight: 'var(--_typography---h3--line-height)',
        letterSpacing: 'var(--_typography---h3--letter-spacing)',
        margin: '0 0 var(--_layout---grid--gap-md) 0',
        color: 'var(--colors--text-primary)',
        fontFamily: 'var(--_typography---h3--font)'
      }}>{title}</h3>

      <div style={{ marginBottom: 'var(--_components---input--bottom-margin)' }}>
        <label style={{
          display: 'block',
          fontSize: 'var(--_components---input-label--font-size)',
          fontWeight: 'var(--_components---input-label--font-weight)',
          lineHeight: 'var(--_components---input-label--line-height)',
          letterSpacing: 'var(--_components---input-label--letter-spacing)',
          color: 'var(--colors--text-primary)',
          marginBottom: 'var(--_layout---grid--gap-sm)',
          fontFamily: 'var(--_components---input-label--font)'
        }}>
          Amount
        </label>
        <div style={{ display: 'flex', gap: 'var(--_layout---grid--gap-sm)', alignItems: 'center' }}>
          <select
            value={fromCurrency}
            onChange={(e) => setFromCurrency(e.target.value)}
            style={{
              padding: 'var(--_layout---spacing--padding-sm)',
              fontSize: 'var(--_components---input--font-size)',
              lineHeight: 'var(--_components---input--line-height)',
              fontWeight: 'var(--_components---input--font-weight)',
              letterSpacing: 'var(--_components---input--letter-spacing)',
              fontFamily: 'var(--_components---input--font)',
              border: `2px solid var(--colors--border)`,
              borderRadius: 'var(--_components---input--border-radius)',
              outline: 'none',
              cursor: 'pointer',
              backgroundColor: 'var(--colors--background)',
              color: 'var(--colors--text-primary)'
            }}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="CAD">CAD</option>
            <option value="AUD">AUD</option>
            <option value="JPY">JPY</option>
          </select>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            style={{
              flex: '1',
              padding: 'var(--_layout---spacing--padding-sm)',
              fontSize: 'var(--_typography---paragraph-lg--font-size)',
              lineHeight: 'var(--_typography---paragraph-lg--line-height)',
              fontFamily: 'var(--_typography---paragraph-lg--font)',
              border: `2px solid var(--colors--border)`,
              borderRadius: 'var(--_components---input--border-radius)',
              outline: 'none',
              transition: 'border-color 0.2s',
              backgroundColor: 'var(--colors--background)',
              color: 'var(--colors--text-primary)'
            }}
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--colors--primary-accent)'}
            onBlur={(e) => e.currentTarget.style.borderColor = 'var(--colors--border)'}
          />
        </div>
      </div>

      {showSwapButton && (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--_layout---grid--gap-md)' }}>
          <button
            onClick={swapCurrencies}
            style={{
              padding: 'var(--_layout---spacing--padding-xs) var(--_layout---spacing--padding-sm)',
              backgroundColor: 'var(--colors--secondary-background)',
              border: 'none',
              borderRadius: 'var(--_components---button--border-radius)',
              cursor: 'pointer',
              fontSize: 'var(--_typography---h4--font-size)',
              transition: 'background-color 0.2s',
              color: 'var(--colors--text-primary)',
              fontFamily: 'var(--_typography---fonts--primary-font)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--_color---neutral--200)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--colors--secondary-background)'}
          >
            ⇅
          </button>
        </div>
      )}

      <div style={{ marginBottom: 'var(--_components---input--bottom-margin)' }}>
        <label style={{
          display: 'block',
          fontSize: 'var(--_components---input-label--font-size)',
          fontWeight: 'var(--_components---input-label--font-weight)',
          lineHeight: 'var(--_components---input-label--line-height)',
          letterSpacing: 'var(--_components---input-label--letter-spacing)',
          color: 'var(--colors--text-primary)',
          marginBottom: 'var(--_layout---grid--gap-sm)',
          fontFamily: 'var(--_components---input-label--font)'
        }}>
          Converted Amount
        </label>
        <div style={{ display: 'flex', gap: 'var(--_layout---grid--gap-sm)', alignItems: 'center' }}>
          <select
            value={toCurrency}
            onChange={(e) => setToCurrency(e.target.value)}
            style={{
              padding: 'var(--_layout---spacing--padding-sm)',
              fontSize: 'var(--_components---input--font-size)',
              lineHeight: 'var(--_components---input--line-height)',
              fontWeight: 'var(--_components---input--font-weight)',
              letterSpacing: 'var(--_components---input--letter-spacing)',
              fontFamily: 'var(--_components---input--font)',
              border: `2px solid var(--colors--border)`,
              borderRadius: 'var(--_components---input--border-radius)',
              outline: 'none',
              cursor: 'pointer',
              backgroundColor: 'var(--colors--background)',
              color: 'var(--colors--text-primary)'
            }}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="CAD">CAD</option>
            <option value="AUD">AUD</option>
            <option value="JPY">JPY</option>
          </select>
          <div style={{
            flex: '1',
            padding: 'var(--_layout---spacing--padding-sm)',
            fontSize: 'var(--_typography---paragraph-lg--font-size)',
            lineHeight: 'var(--_typography---paragraph-lg--line-height)',
            fontFamily: 'var(--_typography---paragraph-lg--font)',
            border: `2px solid var(--colors--border)`,
            borderRadius: 'var(--_components---input--border-radius)',
            backgroundColor: 'var(--colors--secondary-background)',
            fontWeight: '600',
            color: loading ? 'var(--_color---neutral--500)' : 'var(--colors--text-primary)'
          }}>
            {loading ? '...' : formatCurrency(convertedAmount, toCurrency)}
          </div>
        </div>
      </div>

      {exchangeRate > 0 && (
        <div style={{
          padding: 'var(--_layout---spacing--padding-sm)',
          backgroundColor: 'var(--colors--secondary-background)',
          borderRadius: 'var(--_components---card--border-radius)',
          fontSize: 'var(--_typography---paragraph-sm--font-size)',
          lineHeight: 'var(--_typography---paragraph-sm--line-height)',
          color: 'var(--colors--text-secondary)',
          textAlign: 'center',
          fontFamily: 'var(--_typography---paragraph-sm--font)'
        }}>
          <strong>Exchange Rate:</strong> 1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
        </div>
      )}

      {error && (
        <div style={{
          padding: 'var(--_layout---spacing--padding-sm)',
          backgroundColor: 'var(--colors--secondary-background)',
          borderRadius: 'var(--_components---card--border-radius)',
          fontSize: 'var(--_typography---paragraph-sm--font-size)',
          lineHeight: 'var(--_typography---paragraph-sm--line-height)',
          color: 'var(--_color---neutral--900)',
          textAlign: 'center',
          marginTop: 'var(--_layout---spacing--padding-sm)',
          border: `1px solid var(--colors--border)`,
          fontFamily: 'var(--_typography---paragraph-sm--font)'
        }}>
          {error}
        </div>
      )}
    </div>
  );
};

export default CurrencyConverter;

