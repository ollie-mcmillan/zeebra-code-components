import { useMemo, useState } from "react";
import type { CSSProperties, FormEvent } from "react";

type NormalizedRoute = {
  id: string;
  airlineCode: string;
  origin: string;
  destination: string;
  stops: number;
  equipment: string;
  codeshare: boolean;
};

export interface FlightLookupProps {
  title: string;
  defaultOrigin: string;
  defaultDestination: string;
  defaultDate: string;
  maxResults: number;
}

const containerStyles: CSSProperties = {
  display: "grid",
  gridTemplateRows: "auto auto 1fr",
  gap: "20px",
  background: "var(--colors--secondary-background)",
  borderRadius: "var(--_components---card--border-radius, 20px)",
  border: "1px solid var(--colors--border)",
  padding: "24px",
  boxShadow: "0 24px 45px rgba(15, 23, 42, 0.08)",
  fontFamily: "inherit",
  color: "var(--colors--paragraph)",
  maxHeight: "800px",
  height: "fit-content",
};

const formStyles: CSSProperties = {
  display: "grid",
  gap: "16px",
};

const labelStyles: CSSProperties = {
  display: "grid",
  gap: "6px",
  fontSize: "0.9rem",
  fontWeight: 500,
  color: "var(--colors--heading)",
};

const inputStyles: CSSProperties = {
  padding: "12px 14px",
  fontSize: "0.95rem",
  borderRadius: "var(--_components---input--border-radius)",
  border: "1px solid var(--colors--border)",
  background: "var(--colors--background)",
  color: "inherit",
  fontFamily: "inherit",
  boxSizing: "border-box" as const,
};

const buttonStyles: CSSProperties = {
  justifySelf: "flex-start",
  backgroundColor: "var(--colors--primary-accent)",
  color: "var(--button--primary-text)",
  fontWeight: "var(--_components---button--font-weight)",
  fontFamily: "var(--_components---button--font)",
  padding: "var(--_components---button--vertical-padding) var(--_components---button--horizontal-padding)",
  border: "none",
  borderRadius: "var(--_components---button--border-radius)",
  cursor: "pointer",
  fontSize: "1rem",
  lineHeight: 1.2,
  transition: "filter 160ms ease",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
};

const resultsWrapperStyles: CSSProperties = {
  display: "grid",
  gap: "16px",
  minHeight: 0,
  overflow: "hidden",
};

const listContainerStyles: CSSProperties = {
  position: "relative" as const,
  minHeight: 0,
  maxHeight: "400px",
};

const listScrollStyles: CSSProperties = {
  display: "grid",
  gap: "12px",
  overflowY: "auto" as const,
  maxHeight: "400px",
  paddingBottom: "64px",
  paddingRight: "16px",
  scrollbarWidth: "thin" as const,
  scrollbarColor: "var(--colors--border) transparent",
  scrollBehavior: "smooth" as const,
};

const listFadeStyles: CSSProperties = {
  position: "absolute" as const,
  bottom: 0,
  left: 0,
  right: 0,
  height: "60px",
  background: "linear-gradient(to bottom, transparent, var(--colors--secondary-background))",
  pointerEvents: "none" as const,
};

const routeCardStyles: CSSProperties = {
  padding: "16px",
  borderRadius: "var(--_components---card--border-radius, 16px)",
  border: "1px solid var(--colors--border)",
  background: "var(--colors--background)",
  display: "grid",
  gap: "10px",
};

const summaryStyles: CSSProperties = {
  margin: 0,
  fontSize: "0.96rem",
  fontWeight: 600,
  color: "var(--colors--heading)",
};

const metaStyles: CSSProperties = {
  margin: 0,
  fontSize: "0.85rem",
  color: "var(--colors--paragraph)",
  lineHeight: 1.4,
};

const errorStyles: CSSProperties = {
  margin: 0,
  fontSize: "0.9rem",
  color: "var(--colors--status-error, #f87171)",
};

function normalizeCode(value: string) {
  return value.trim().toUpperCase();
}

function formatDateForDisplay(dateString: string): string {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(dateString));
}

function parseRoute(line: string): NormalizedRoute | null {
  const parts = line.split(",");
  if (parts.length < 9) {
    return null;
  }

  const [airline, , sourceAirport, , destinationAirport, , codeshareFlag, stops, equipment] = parts;

  if (!sourceAirport || !destinationAirport) {
    return null;
  }

  return {
    id: `${airline}-${sourceAirport}-${destinationAirport}-${equipment}`,
    airlineCode: airline || "N/A",
    origin: sourceAirport,
    destination: destinationAirport,
    codeshare: codeshareFlag === "Y",
    stops: Number.parseInt(stops || "0", 10) || 0,
    equipment: (equipment || "").replace(/\s+/g, " ").trim(),
  };
}

export default function FlightLookup({
  title,
  defaultOrigin,
  defaultDestination,
  defaultDate,
  maxResults,
}: FlightLookupProps) {
  const [origin, setOrigin] = useState(defaultOrigin);
  const [destination, setDestination] = useState(defaultDestination);
  const [travelDate, setTravelDate] = useState(defaultDate || new Date().toISOString().slice(0, 10));
  const [routes, setRoutes] = useState<NormalizedRoute[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resolvedMaxResults = useMemo(() => {
    if (!Number.isFinite(maxResults) || maxResults <= 0) {
      return 20;
    }
    return Math.min(maxResults, 50);
  }, [maxResults]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const originCode = normalizeCode(origin);
    const destinationCode = normalizeCode(destination);

    if (!originCode || !destinationCode || !travelDate) {
      setError("Enter both airport codes and choose a travel date.");
      setRoutes(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("https://raw.githubusercontent.com/jpatokal/openflights/master/data/routes.dat");
      if (!response.ok) {
        throw new Error(`Routes dataset responded with status ${response.status}`);
      }

      const text = await response.text();
      const matches = text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map(parseRoute)
        .filter((route): route is NormalizedRoute => Boolean(route))
        .filter(
          (route) =>
            normalizeCode(route.origin) === originCode && normalizeCode(route.destination) === destinationCode,
        )
        .slice(0, resolvedMaxResults);

      setRoutes(matches);
    } catch (fetchError) {
      console.error(fetchError);
      setRoutes(null);
      setError("We couldn't load route data right now. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section style={containerStyles} aria-live="polite">
      <style>
        {`
          .flight-lookup-scroll::-webkit-scrollbar {
            width: 8px;
          }
          .flight-lookup-scroll::-webkit-scrollbar-track {
            background: transparent;
          }
          .flight-lookup-scroll::-webkit-scrollbar-thumb {
            background: var(--colors--border);
            border-radius: 4px;
          }
          .flight-lookup-scroll::-webkit-scrollbar-thumb:hover {
            background: var(--colors--paragraph);
            opacity: 0.6;
          }
        `}
      </style>
      <header>
        <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 600, color: "var(--colors--heading)" }}>{title}</h2>
        <p style={{ margin: "8px 0 0", fontSize: "0.95rem", color: "var(--colors--paragraph)" }}>
          Explore published airline routes to plan itineraries. Data sourced from the community-maintained OpenFlights
          dataset (updated periodically).
        </p>
      </header>

      <form style={formStyles} onSubmit={handleSubmit}>
        <label style={labelStyles}>
          Origin airport (IATA or ICAO)
          <input
            value={origin}
            onChange={(event) => setOrigin(event.target.value)}
            placeholder="e.g. SFO"
            style={inputStyles}
          />
        </label>

        <label style={labelStyles}>
          Travel date
          <input
            type="date"
            value={travelDate}
            onChange={(event) => setTravelDate(event.target.value)}
            style={inputStyles}
            min={new Date().toISOString().slice(0, 10)}
          />
        </label>

        <label style={labelStyles}>
          Destination airport
          <input
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="e.g. JFK"
            style={inputStyles}
          />
        </label>

        <button type="submit" style={{ ...buttonStyles, opacity: loading ? 0.75 : 1 }} disabled={loading}>
          {loading ? "Searching…" : "Find routes"}
        </button>

        {error ? <p style={errorStyles}>{error}</p> : null}
      </form>

      <div style={resultsWrapperStyles}>
        <div>
          <p style={{ margin: 0, fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase", opacity: 0.7 }}>
            Results
          </p>
          <p style={{ margin: "4px 0 0", fontSize: "0.9rem" }}>
            {routes === null
              ? "Enter two airports and search to see available routes."
              : routes.length > 0
                ? `Showing ${routes.length} published route${routes.length > 1 ? "s" : ""} for ${formatDateForDisplay(
                    travelDate,
                  )}. Timetables vary by carrier—confirm exact departure times with the airline.`
                : `No published routes were found from ${normalizeCode(origin)} to ${normalizeCode(
                    destination,
                  )}. Try adjusting the airports or date.`}
          </p>
        </div>

        {routes && routes.length > 0 ? (
          <div style={listContainerStyles}>
            <div className="flight-lookup-scroll" style={listScrollStyles}>
              {routes.map((route) => (
                <article key={route.id} style={routeCardStyles}>
                  <p style={summaryStyles}>
                    {route.origin} → {route.destination}
                  </p>
                  <p style={metaStyles}>Airline code: {route.airlineCode}</p>
                  <p style={metaStyles}>
                    {route.stops === 0 ? "Direct flight" : `${route.stops} stop${route.stops > 1 ? "s" : ""}`} ·{" "}
                    Equipment: {route.equipment || "Unknown"}
                  </p>
                  {route.codeshare ? <p style={metaStyles}>Codeshare service available</p> : null}
                </article>
              ))}
            </div>
            <div style={listFadeStyles} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
