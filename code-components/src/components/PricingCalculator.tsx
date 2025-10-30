import { useId, useMemo, useState } from "react";
import type { CSSProperties } from "react";

interface PricingCalculatorProps {
  currencySymbol: string;
  initialTravelerCount: number;
  initialTripsPerTraveler: number;
  initialAverageTripCost: number;
  platformFee: number;
  perTripFee: number;
  savingsRate: number; // expressed as decimal (e.g. 0.18 for 18%)
}

interface CalculatorState {
  travelers: number;
  tripsPerTraveler: number;
  averageTripCost: number;
}

interface Metrics {
  annualTrips: number;
  annualSpend: number;
  expectedSavings: number;
  platformCost: number;
  netSavings: number;
}

const styles: Record<string, CSSProperties> = {
  container: {
    fontFamily: "inherit",
    background: "var(--colors--background)",
    borderRadius: "var(--_components---card--border-radius, 20px)",
    padding: "28px",
    color: "var(--colors--heading, inherit)",
    border: "1px solid var(--colors--border)",
    boxShadow: "0 24px 45px rgba(15, 23, 42, 0.25)",
    display: "grid",
    gap: "24px",
    maxWidth: "600px",
  },
  heading: {
    margin: 0,
    fontFamily: "inherit",
    fontWeight: 600,
    fontSize: "1.5rem",
    lineHeight: 1.3,
  },
  body: {
    display: "grid",
    gap: "24px",
    fontFamily: "inherit",
  },
  controls: {
    display: "grid",
    gap: "18px",
    fontFamily: "inherit",
  },
  field: {
    display: "grid",
    gap: "8px",
    fontFamily: "inherit",
  },
  labelRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    fontFamily: "inherit",
    color: "inherit",
  },
  label: {
    margin: 0,
    fontFamily: "inherit",
    fontSize: "0.95rem",
    fontWeight: 500,
  },
  value: {
    fontFamily: "inherit",
    fontSize: "0.9rem",
    opacity: 0.8,
  },
  slider: {
    width: "100%",
    accentColor: "var(--_color---primary--brand-blue, #2563eb)",
  },
  results: {
    display: "grid",
    gap: "16px",
    fontFamily: "inherit",
    background: "var(--colors--secondary-background, #0f172a)",
    padding: "18px",
    borderRadius: "16px",
    border: "1px solid rgba(148, 163, 184, 0.18)",
  },
  metricGrid: {
    display: "grid",
    gap: "12px",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    fontFamily: "inherit",
  },
  metricCard: {
    background: "var(--colors--background)",
    borderRadius: "12px",
    border: "1px solid rgba(148, 163, 184, 0.15)",
    padding: "12px 14px",
    fontFamily: "inherit",
  },
  metricLabel: {
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    opacity: 0.7,
    fontFamily: "inherit",
    margin: 0,
  },
  metricValue: {
    margin: "6px 0 0",
    fontSize: "1.15rem",
    fontWeight: 600,
    fontFamily: "inherit",
  },
  netSavings: {
    margin: "4px 0 0",
    fontSize: "1.4rem",
    fontWeight: 600,
    fontFamily: "inherit",
  },
  helperText: {
    margin: 0,
    fontSize: "0.82rem",
    opacity: 0.75,
    fontFamily: "inherit",
  },
};

function formatCurrency(value: number, currencySymbol: string): string {
  const absoluteValue = Math.abs(value);
  const formatter = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: absoluteValue >= 100 ? 0 : 2,
  });

  const formatted = formatter.format(value);
  return `${currencySymbol}${formatted}`;
}

function calculateMetrics(state: CalculatorState, config: PricingCalculatorProps): Metrics {
  const annualTrips = state.travelers * state.tripsPerTraveler;
  const annualSpend = annualTrips * state.averageTripCost;
  const expectedSavings = annualSpend * config.savingsRate;
  const platformCost = config.platformFee * 12 + annualTrips * config.perTripFee;
  const netSavings = expectedSavings - platformCost;

  return { annualTrips, annualSpend, expectedSavings, platformCost, netSavings };
}

interface SliderFieldProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  suffix?: string;
  onChange: (value: number) => void;
}

function SliderField({ id, label, min, max, step, value, suffix, onChange }: SliderFieldProps) {
  return (
    <div style={styles.field}>
      <div style={styles.labelRow}>
        <label style={styles.label} htmlFor={id}>
          {label}
        </label>
        <span style={styles.value}>
          {value.toLocaleString()} {suffix}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={styles.slider}
      />
    </div>
  );
}

export function PricingCalculator({
  currencySymbol,
  initialTravelerCount,
  initialTripsPerTraveler,
  initialAverageTripCost,
  platformFee,
  perTripFee,
  savingsRate,
}: PricingCalculatorProps) {
  const [state, setState] = useState<CalculatorState>({
    travelers: initialTravelerCount,
    tripsPerTraveler: initialTripsPerTraveler,
    averageTripCost: initialAverageTripCost,
  });

  const calculatorId = useId();

  const metrics = useMemo(
    () =>
      calculateMetrics(state, {
        currencySymbol,
        initialTravelerCount,
        initialTripsPerTraveler,
        initialAverageTripCost,
        platformFee,
        perTripFee,
        savingsRate,
      }),
    [state, currencySymbol, initialTravelerCount, initialTripsPerTraveler, initialAverageTripCost, platformFee, perTripFee, savingsRate],
  );

  const monthlyPlatformCost = metrics.platformCost / 12;
  const monthlySavings = metrics.expectedSavings / 12;
  const monthlyNet = metrics.netSavings / 12;

  return (
    <section style={styles.container} aria-live="polite">
      <div>
        <h2 style={styles.heading}>Estimate your travel program ROI</h2>
        <p style={styles.helperText}>
          Adjust the sliders to approximate how much your organization could save by centralizing travel
          with our platform.
        </p>
      </div>

      <div style={styles.body}>
        <div style={styles.controls}>
          <SliderField
            id={`${calculatorId}-travelers`}
            label="Team size (active travelers)"
            min={5}
            max={500}
            step={5}
            value={state.travelers}
            onChange={(travelers) => setState((prev) => ({ ...prev, travelers }))}
          />
          <SliderField
            id={`${calculatorId}-trips`}
            label="Trips per traveler each year"
            min={1}
            max={12}
            step={1}
            value={state.tripsPerTraveler}
            onChange={(tripsPerTraveler) => setState((prev) => ({ ...prev, tripsPerTraveler }))}
            suffix="trips"
          />
          <SliderField
            id={`${calculatorId}-cost`}
            label="Average trip cost"
            min={200}
            max={3000}
            step={50}
            value={state.averageTripCost}
            onChange={(averageTripCost) => setState((prev) => ({ ...prev, averageTripCost }))}
            suffix={`${currencySymbol}`}
          />
        </div>

        <div style={styles.results}>
          <div>
            <p style={styles.metricLabel}>Projected net savings / month</p>
            <p style={styles.netSavings}>{formatCurrency(monthlyNet, currencySymbol)}</p>
            <p style={styles.helperText}>
              Based on {formatCurrency(monthlySavings, currencySymbol)} in managed savings minus{" "}
              {formatCurrency(monthlyPlatformCost, currencySymbol)} in platform fees.
            </p>
          </div>

          <div style={styles.metricGrid}>
            <div style={styles.metricCard}>
              <p style={styles.metricLabel}>Annual trips</p>
              <p style={styles.metricValue}>{metrics.annualTrips.toLocaleString()}</p>
            </div>
            <div style={styles.metricCard}>
              <p style={styles.metricLabel}>Annual travel spend</p>
              <p style={styles.metricValue}>{formatCurrency(metrics.annualSpend, currencySymbol)}</p>
            </div>
            <div style={styles.metricCard}>
              <p style={styles.metricLabel}>Expected annual savings</p>
              <p style={styles.metricValue}>{formatCurrency(metrics.expectedSavings, currencySymbol)}</p>
            </div>
            <div style={styles.metricCard}>
              <p style={styles.metricLabel}>Annual platform cost</p>
              <p style={styles.metricValue}>{formatCurrency(metrics.platformCost, currencySymbol)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PricingCalculator;
