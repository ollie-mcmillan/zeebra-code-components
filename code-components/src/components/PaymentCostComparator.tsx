import React, { useState, useEffect } from 'react';
import '../zeebra-template.css';

interface PaymentCostComparatorProps {
  title?: string;
  subtitle?: string;
  monthlyVolume?: number;
  averageTransaction?: number;
  showAnnualSavings?: boolean;
}

interface Processor {
  name: string;
  percentFee: number;
  fixedFee: number;
  monthlyFee?: number;
  color: string;
}

const PaymentCostComparator: React.FC<PaymentCostComparatorProps> = ({
  title = "Compare Payment Processing Costs",
  subtitle = "See how much you could save with Zeebra",
  monthlyVolume = 50000,
  averageTransaction = 100,
  showAnnualSavings = true
}) => {
  const [volume, setVolume] = useState<string>(monthlyVolume.toString());
  const [avgTransaction, setAvgTransaction] = useState<string>(averageTransaction.toString());
  const [results, setResults] = useState<Array<Processor & { totalCost: number; transactionCount: number }>>([]);

  const processors: Processor[] = [
    {
      name: "Zeebra",
      percentFee: 2.6,
      fixedFee: 0.30,
      color: "var(--colors--primary-accent)"
    },
    {
      name: "Stripe",
      percentFee: 2.9,
      fixedFee: 0.30,
      color: "#635BFF"
    },
    {
      name: "PayPal",
      percentFee: 3.49,
      fixedFee: 0.49,
      color: "#0070BA"
    },
    {
      name: "Square",
      percentFee: 2.9,
      fixedFee: 0.30,
      color: "#000000"
    },
    {
      name: "Braintree",
      percentFee: 2.9,
      fixedFee: 0.30,
      color: "#6B73FF"
    }
  ];

  useEffect(() => {
    const numVolume = parseFloat(volume) || 0;
    const numAvgTransaction = parseFloat(avgTransaction) || 0;
    const transactionCount = numAvgTransaction > 0 ? numVolume / numAvgTransaction : 0;

    const calculated = processors.map(processor => {
      const totalCost = (numVolume * processor.percentFee / 100) + (transactionCount * processor.fixedFee) + (processor.monthlyFee || 0);
      return {
        ...processor,
        totalCost,
        transactionCount
      };
    });

    // Sort by total cost (lowest first)
    calculated.sort((a, b) => a.totalCost - b.totalCost);
    setResults(calculated);
  }, [volume, avgTransaction]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const zeebraResult = results.find(r => r.name === "Zeebra");
  const highestCost = results[results.length - 1];
  const savings = highestCost && zeebraResult ? highestCost.totalCost - zeebraResult.totalCost : 0;
  const annualSavings = savings * 12;

  return (
    <div style={{
      padding: 'var(--_components---section--padding)',
      backgroundColor: 'var(--colors--secondary-background)',
      borderRadius: 'var(--_components---card--border-radius)',
      border: `1px solid var(--colors--border)`,
      width: 'auto',
      maxWidth: '100%',
      margin: '0 auto',
      fontFamily: 'var(--_typography---fonts--primary-font)'
    }}>
      <div style={{ textAlign: 'center', marginBottom: 'var(--_layout---grid--gap-main)' }}>
        <h2 style={{
          fontSize: 'var(--_typography---h2--font-size)',
          fontWeight: 'var(--_typography---h2--font-weight)',
          lineHeight: 'var(--_typography---h2--line-height)',
          letterSpacing: 'var(--_typography---h2--letter-spacing)',
          margin: '0 0 var(--_typography---h2--bottom-margin) 0',
          color: 'var(--colors--text-primary)',
          fontFamily: 'var(--_typography---h2--font)'
        }}>{title}</h2>
        <p style={{
          fontSize: 'var(--_typography---paragraph-lg--font-size)',
          lineHeight: 'var(--_typography---paragraph-lg--line-height)',
          color: 'var(--colors--text-secondary)',
          margin: '0',
          fontFamily: 'var(--_typography---paragraph-lg--font)'
        }}>{subtitle}</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 'var(--_layout---grid--gap-md)',
        marginBottom: 'var(--_layout---grid--gap-main)'
      }}>
        <div style={{ minWidth: 0 }}>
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
            Monthly Transaction Volume
          </label>
          <div style={{ position: 'relative', width: '100%' }}>
            <span style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: 'var(--_typography---paragraph-body--font-size)',
              color: 'var(--colors--text-secondary)',
              fontWeight: '600',
              fontFamily: 'var(--_typography---paragraph-body--font)',
              zIndex: 1
            }}>$</span>
            <input
              type="number"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
              placeholder="50000"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: 'var(--_layout---spacing--padding-sm) var(--_layout---spacing--padding-sm) var(--_layout---spacing--padding-sm) 32px',
                fontSize: 'var(--_components---input--font-size)',
                lineHeight: 'var(--_components---input--line-height)',
                fontWeight: 'var(--_components---input--font-weight)',
                letterSpacing: 'var(--_components---input--letter-spacing)',
                fontFamily: 'var(--_components---input--font)',
                border: `2px solid var(--colors--border)`,
                borderRadius: 'var(--_components---input--border-radius)',
                outline: 'none',
                transition: 'border-color 0.2s',
                backgroundColor: 'var(--colors--background)',
                color: 'var(--colors--text-primary)',
                maxWidth: '100%'
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--colors--primary-accent)'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'var(--colors--border)'}
            />
          </div>
        </div>

        <div style={{ minWidth: 0 }}>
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
            Average Transaction Amount
          </label>
          <div style={{ position: 'relative', width: '100%' }}>
            <span style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: 'var(--_typography---paragraph-body--font-size)',
              color: 'var(--colors--text-secondary)',
              fontWeight: '600',
              fontFamily: 'var(--_typography---paragraph-body--font)',
              zIndex: 1
            }}>$</span>
            <input
              type="number"
              value={avgTransaction}
              onChange={(e) => setAvgTransaction(e.target.value)}
              placeholder="100"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: 'var(--_layout---spacing--padding-sm) var(--_layout---spacing--padding-sm) var(--_layout---spacing--padding-sm) 32px',
                fontSize: 'var(--_components---input--font-size)',
                lineHeight: 'var(--_components---input--line-height)',
                fontWeight: 'var(--_components---input--font-weight)',
                letterSpacing: 'var(--_components---input--letter-spacing)',
                fontFamily: 'var(--_components---input--font)',
                border: `2px solid var(--colors--border)`,
                borderRadius: 'var(--_components---input--border-radius)',
                outline: 'none',
                transition: 'border-color 0.2s',
                backgroundColor: 'var(--colors--background)',
                color: 'var(--colors--text-primary)',
                maxWidth: '100%'
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--colors--primary-accent)'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'var(--colors--border)'}
            />
          </div>
        </div>
      </div>

      {results.length > 0 && (
        <>
          <div style={{
            display: 'grid',
            gap: 'var(--_layout---grid--gap-sm)',
            marginBottom: 'var(--_layout---grid--gap-main)'
          }}>
            {results.map((processor, index) => {
              const isZeebra = processor.name === "Zeebra";
              const maxCost = results[results.length - 1].totalCost;
              const percentage = (processor.totalCost / maxCost) * 100;

              return (
                <div
                  key={processor.name}
                  style={{
                    padding: 'var(--_components---card--padding)',
                    borderRadius: 'var(--_components---card--border-radius)',
                    backgroundColor: isZeebra ? 'var(--colors--secondary-background)' : 'var(--colors--background)',
                    border: isZeebra ? `2px solid var(--colors--primary-accent)` : `1px solid var(--colors--border)`,
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--_layout---grid--gap-md)'
                  }}
                >
                  {isZeebra && (
                    <div style={{
                      position: 'absolute',
                      top: '-10px',
                      left: 'var(--_layout---grid--gap-md)',
                      backgroundColor: 'var(--colors--primary-accent)',
                      color: 'var(--_color---neutral--white)',
                      padding: '4px 12px',
                      borderRadius: 'var(--_components---button--border-radius)',
                      fontSize: 'var(--_typography---paragraph-sm--font-size)',
                      fontWeight: 'var(--_components---button--font-weight)',
                      fontFamily: 'var(--_components---button--font)'
                    }}>
                      Best Value
                    </div>
                  )}

                  <div style={{ flex: '1', minWidth: 0 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--_layout---grid--gap-sm)',
                      marginBottom: '8px'
                    }}>
                      <div style={{
                        width: '4px',
                        height: '24px',
                        backgroundColor: processor.color,
                        borderRadius: '2px'
                      }} />
                      <h3 style={{
                        fontSize: 'var(--_typography---h4--font-size)',
                        fontWeight: 'var(--_typography---h4--font-weight)',
                        lineHeight: 'var(--_typography---h4--line-height)',
                        letterSpacing: 'var(--_typography---h4--letter-spacing)',
                        margin: '0',
                        color: 'var(--colors--text-primary)',
                        fontFamily: 'var(--_typography---h4--font)'
                      }}>{processor.name}</h3>
                    </div>
                    <p style={{
                      fontSize: 'var(--_typography---paragraph-sm--font-size)',
                      lineHeight: 'var(--_typography---paragraph-sm--line-height)',
                      color: 'var(--colors--text-secondary)',
                      margin: '0',
                      fontFamily: 'var(--_typography---paragraph-sm--font)'
                    }}>
                      {processor.percentFee}% + ${processor.fixedFee.toFixed(2)} per transaction
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{
                      fontSize: 'var(--_typography---h3--font-size)',
                      fontWeight: 'var(--_typography---h3--font-weight)',
                      lineHeight: 'var(--_typography---h3--line-height)',
                      color: isZeebra ? 'var(--colors--primary-accent)' : 'var(--colors--text-primary)',
                      fontFamily: 'var(--_typography---h3--font)',
                      marginBottom: '4px'
                    }}>
                      {formatCurrency(processor.totalCost)}
                    </div>
                    <div style={{
                      fontSize: 'var(--_typography---paragraph-sm--font-size)',
                      lineHeight: 'var(--_typography---paragraph-sm--line-height)',
                      color: 'var(--colors--text-secondary)',
                      fontFamily: 'var(--_typography---paragraph-sm--font)'
                    }}>
                      per month
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {showAnnualSavings && savings > 0 && (
            <div style={{
              padding: 'var(--_layout---grid--gap-main)',
              borderRadius: 'var(--_components---card--border-radius)',
              backgroundColor: 'var(--colors--secondary-background)',
              border: `2px solid var(--colors--border)`,
              textAlign: 'center'
            }}>
              <div style={{
                fontSize: 'var(--_typography---paragraph-body--font-size)',
                lineHeight: 'var(--_typography---paragraph-body--line-height)',
                color: 'var(--colors--text-secondary)',
                marginBottom: 'var(--_layout---grid--gap-sm)',
                fontFamily: 'var(--_typography---paragraph-body--font)'
              }}>
                Potential Monthly Savings with Zeebra
              </div>
              <div style={{
                fontSize: 'var(--_typography---h1--font-size)',
                fontWeight: 'var(--_typography---h1--font-weight)',
                lineHeight: 'var(--_typography---h1--line-height)',
                color: 'var(--colors--primary-accent)',
                marginBottom: 'var(--_layout---grid--gap-sm)',
                fontFamily: 'var(--_typography---h1--font)'
              }}>
                {formatCurrency(savings)}
              </div>
              <div style={{
                fontSize: 'var(--_typography---paragraph-lg--font-size)',
                lineHeight: 'var(--_typography---paragraph-lg--line-height)',
                color: 'var(--colors--text-secondary)',
                fontFamily: 'var(--_typography---paragraph-lg--font)'
              }}>
                That's <strong>{formatCurrency(annualSavings)}</strong> per year!
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PaymentCostComparator;

