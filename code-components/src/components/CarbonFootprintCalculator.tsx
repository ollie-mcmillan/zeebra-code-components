import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import type { Icon, LayerGroup, Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";

type LeafletNamespace = typeof import("leaflet");

let leafletPromise: Promise<LeafletNamespace> | null = null;

async function loadLeaflet(): Promise<LeafletNamespace | null> {
  if (typeof window === "undefined") {
    return null;
  }

  if (!leafletPromise) {
    leafletPromise = import("leaflet").then((module) => (module.default ?? module) as LeafletNamespace);
  }

  try {
    return await leafletPromise;
  } catch (error) {
    leafletPromise = null;
    throw error;
  }
}

function createMarkerIcon(leaflet: LeafletNamespace): Icon {
  return leaflet.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });
}

type TransportMode = "flight" | "rail" | "car" | "coach";

interface CarbonFootprintCalculatorProps {
  title: string;
  defaultOrigin: string;
  defaultDestination: string;
  /**
   * Comma-separated list (e.g. "flight, rail, car") that controls which transport modes appear.
   */
  allowedModes: string;
}

interface GeocodeResult {
  lat: number;
  lon: number;
  label: string;
}

interface JourneyResult {
  origin: GeocodeResult;
  destination: GeocodeResult;
  distanceKm: number;
  emissionKg: number;
  mode: TransportMode;
}

const EARTH_RADIUS_KM = 6371;
const MILES_PER_KM = 0.621371;

const DEFAULT_MODES: TransportMode[] = ["flight", "rail", "car"];

const EMISSION_FACTORS: Record<TransportMode, number> = {
  flight: 0.254, // kg CO₂e / passenger-km, long-haul economy avg
  rail: 0.041,
  car: 0.192,
  coach: 0.027,
};

const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

const baseStyles: Record<string, CSSProperties> = {
  container: {
    display: "grid",
    gap: "var(--_layout---grid--gap-md)",
    gridTemplateColumns: "1fr",
    width: "100%",
    fontFamily: "var(--_typography---paragraph-body--font)",
    fontSize: "var(--_typography---paragraph-body--font-size)",
    lineHeight: "var(--_typography---paragraph-body--line-height)",
    color: "var(--colors--paragraph)",
  },
  topCard: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "var(--_layout---grid--gap-md)",
    background: "var(--colors--secondary-background)",
    borderRadius: "var(--_components---card--border-radius, 20px)",
    border: "1px solid var(--colors--border)",
    padding: "var(--_components---card--padding)",
    boxShadow: "0 24px 45px rgba(15, 23, 42, 0.08)",
    alignItems: "stretch",
  },
  topCardDesktop: {
    gridTemplateColumns: "minmax(260px, 320px) minmax(320px, 1fr)",
    gap: "calc(var(--_layout---grid--gap-sm) * 3.5)",
  },
  sidebar: {
    display: "grid",
    gap: "calc(var(--_layout---grid--gap-sm) * 2)",
    alignContent: "start",
  },
  resultsColumn: {
    display: "grid",
    gap: "calc(var(--_layout---grid--gap-sm) * 2.25)",
    gridTemplateRows: "auto auto auto",
    alignContent: "start",
    background: "var(--colors--background)",
    borderRadius: "var(--_components---card--border-radius, 20px)",
    border: "1px solid var(--colors--border)",
    padding: "20px 22px",
  },
  resultsColumnDesktop: {
    gridTemplateRows: "auto 1fr auto",
    alignContent: "space-between",
    height: "auto",
  },
  resultsTitle: {
    margin: 0,
    fontFamily: "var(--_typography---eyebrow--font)",
    fontSize: "var(--_typography---eyebrow--font-size)",
    textTransform: "uppercase",
    letterSpacing: "var(--_typography---eyebrow--letter-spacing)",
    color: "var(--colors--paragraph)",
  },
  resultsValue: {
    margin: 0,
    fontFamily: "var(--_typography---h2--font)",
    fontSize: "var(--_typography---h2--font-size)",
    fontWeight: 700,
    color: "var(--colors--heading)",
  },
  resultsText: {
    margin: 0,
    fontSize: "var(--_typography---paragraph-body--font-size)",
    color: "var(--colors--paragraph)",
    lineHeight: "var(--_typography---paragraph-body--line-height)",
  },
  statsList: {
    display: "grid",
    gap: "calc(var(--_layout---grid--gap-sm) * 1.5)",
    alignContent: "center",
  },
  statsItem: {
    display: "grid",
    gap: "4px",
  },
  statsLabel: {
    margin: 0,
    fontSize: "var(--_typography---paragraph-sm--font-size)",
    textTransform: "uppercase",
    letterSpacing: "var(--_typography---eyebrow--letter-spacing)",
    opacity: 0.7,
    color: "var(--colors--paragraph)",
  },
  statsValue: {
    margin: 0,
    fontSize: "var(--_typography---paragraph-lg--font-size)",
    fontWeight: 600,
    color: "var(--colors--heading)",
  },
  resultsFootnote: {
    margin: 0,
    fontSize: "var(--_typography---paragraph-sm--font-size)",
    color: "var(--colors--paragraph)",
    opacity: 0.9,
  },
  header: {
    display: "grid",
    gap: "var(--_layout---grid--gap-sm)",
  },
  title: {
    margin: 0,
    fontFamily: "var(--_typography---h3--font)",
    fontSize: "var(--_typography---h3--font-size)",
    lineHeight: 1.3,
    fontWeight: 600,
    color: "var(--colors--heading)",
  },
  subtitle: {
    margin: 0,
    fontSize: "var(--_typography---paragraph-body--font-size)",
    fontFamily: "var(--_typography---paragraph-body--font)",
    color: "var(--colors--paragraph)",
  },
  form: {
    display: "grid",
    gap: "var(--_components---input--bottom-margin)",
  },
  fieldGroup: {
    display: "grid",
    gap: "var(--_layout---grid--gap-sm)",
  },
  label: {
    fontFamily: "var(--_components---input-label--font)",
    fontSize: "var(--_components---input-label--font-size)",
    fontWeight: "var(--_components---input-label--font-weight)",
    marginBottom: "4px",
    color: "var(--colors--paragraph)",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: "var(--_components---input--border-radius)",
    border: "1px solid var(--colors--border)",
    fontSize: "var(--_components---input--font-size)",
    fontFamily: "var(--_components---input--font)",
    color: "inherit",
    background: "var(--colors--background)",
    boxSizing: "border-box",
  },
  select: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: "var(--_components---input--border-radius)",
    border: "1px solid var(--colors--border)",
    fontSize: "var(--_components---input--font-size)",
    fontFamily: "var(--_components---input--font)",
    color: "inherit",
    background: "var(--colors--background)",
    boxSizing: "border-box",
  },
  map: {
    width: "100%",
    height: "100%",
    minHeight: "280px",
  },
  mapDesktop: {
    minHeight: "360px",
  },
  error: {
    fontSize: "var(--_typography---paragraph-sm--font-size)",
    color: "var(--colors--status-error, #f87171)",
    margin: 0,
  },
  mapShell: {
    background: "var(--colors--background)",
    borderRadius: "var(--_components---card--border-radius, 20px)",
    border: "1px solid var(--colors--border)",
    overflow: "hidden",
    minHeight: "280px",
    boxShadow: "0 24px 45px rgba(15, 23, 42, 0.08)",
  },
  mapShellDesktop: {
    minHeight: "360px",
  },
  buttonWrapper: {
    justifySelf: "flex-start",
  },
  button: {
    backgroundColor: "var(--colors--primary-accent)",
    color: "var(--button--primary-text)",
    fontWeight: "var(--_components---button--font-weight)",
    fontFamily: "var(--_components---button--font)",
    fontSize: "var(--_components---button--font-size)",
    lineHeight: "var(--_components---button--line-height)",
    letterSpacing: "var(--_components---button--letter-spacing)",
    padding: "var(--_components---button--vertical-padding) var(--_components---button--horizontal-padding)",
    border: "none",
    borderRadius: "var(--_components---button--border-radius)",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "var(--_layout---grid--gap-sm)",
    transition: "filter 160ms ease",
    textDecoration: "none",
  },
};

function isTransportMode(value: string): value is TransportMode {
  return value === "flight" || value === "rail" || value === "car" || value === "coach";
}

function parseAllowedModes(input: string): TransportMode[] {
  const deduped = new Set<TransportMode>();
  input
    .split(",")
    .map((mode) => mode.trim().toLowerCase())
    .forEach((mode) => {
      if (isTransportMode(mode)) {
        deduped.add(mode);
      }
    });

  const parsed = Array.from(deduped);
  return parsed.length > 0 ? parsed : DEFAULT_MODES;
}

function getModeLabel(mode: TransportMode): string {
  switch (mode) {
    case "rail":
      return "Rail";
    case "car":
      return "Car";
    case "coach":
      return "Coach";
    case "flight":
    default:
      return "Flight";
  }
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function distanceInKm(a: GeocodeResult, b: GeocodeResult): number {
  const deltaLat = toRadians(b.lat - a.lat);
  const deltaLon = toRadians(b.lon - a.lon);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const sinLat = Math.sin(deltaLat / 2);
  const sinLon = Math.sin(deltaLon / 2);

  const haversine = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * (sinLon * sinLon);
  const arc = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  return EARTH_RADIUS_KM * arc;
}

async function geocodePlace(query: string): Promise<GeocodeResult | null> {
  if (!query.trim()) {
    return null;
  }

  const endpoint = `https://geocode.maps.co/search?limit=1&q=${encodeURIComponent(query)}`;
  const response = await fetch(endpoint, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Geocoding failed with status ${response.status}`);
  }

  const data: Array<{ lat: string; lon: string; display_name: string }> = await response.json();
  if (!Array.isArray(data) || data.length === 0) {
    return null;
  }

  const match = data[0];
  const lat = Number.parseFloat(match.lat);
  const lon = Number.parseFloat(match.lon);

  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return null;
  }

  return {
    lat,
    lon,
    label: match.display_name,
  };
}

export default function CarbonFootprintCalculator({
  title,
  defaultOrigin,
  defaultDestination,
  allowedModes,
}: CarbonFootprintCalculatorProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerGroupRef = useRef<LayerGroup | null>(null);
  const markerIconRef = useRef<Icon | null>(null);
  const leafletRef = useRef<LeafletNamespace | null>(null);
  const journeyRef = useRef<JourneyResult | null>(null);
  const requestIdRef = useRef(0);
  const initializedRef = useRef(false);

  const normalizedModes = useMemo(() => parseAllowedModes(allowedModes), [allowedModes]);
  const [selectedMode, setSelectedMode] = useState<TransportMode>(normalizedModes[0]);

  useEffect(() => {
    if (!normalizedModes.includes(selectedMode)) {
      setSelectedMode(normalizedModes[0]);
    }
  }, [normalizedModes, selectedMode]);

  const [originInput, setOriginInput] = useState(defaultOrigin);
  const [destinationInput, setDestinationInput] = useState(defaultDestination);
  const [journey, setJourney] = useState<JourneyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(typeof window !== "undefined" ? window.innerWidth >= 768 : true);

  useEffect(() => {
    setOriginInput(defaultOrigin);
  }, [defaultOrigin]);

  useEffect(() => {
    setDestinationInput(defaultDestination);
  }, [defaultDestination]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const updateMap = useCallback((result: JourneyResult | null) => {
    const leaflet = leafletRef.current;
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;

    if (!leaflet || !map || !layerGroup) {
      return;
    }

    layerGroup.clearLayers();

    if (!result) {
      map.setView([20, 0], 2);
      return;
    }

    const icon = markerIconRef.current ?? createMarkerIcon(leaflet);
    markerIconRef.current = icon;

    const originLatLng = leaflet.latLng(result.origin.lat, result.origin.lon);
    const destinationLatLng = leaflet.latLng(result.destination.lat, result.destination.lon);

    const originMarker = leaflet
      .marker(originLatLng, { icon })
      .bindPopup(`<strong>Origin</strong><br/>${result.origin.label}`);
    const destinationMarker = leaflet
      .marker(destinationLatLng, { icon })
      .bindPopup(`<strong>Destination</strong><br/>${result.destination.label}`);

    const line = leaflet.polyline([originLatLng, destinationLatLng], {
      color: "#38bdf8",
      weight: 4,
      opacity: 0.75,
      dashArray: "8 8",
    });

    layerGroup.addLayer(originMarker);
    layerGroup.addLayer(destinationMarker);
    layerGroup.addLayer(line);

    map.fitBounds(leaflet.latLngBounds([originLatLng, destinationLatLng]), {
      padding: [32, 32],
      maxZoom: 6,
    });
  }, []);

  useEffect(() => {
    let cancelled = false;

    const initializeMap = async () => {
      if (mapRef.current || !mapContainerRef.current || typeof window === "undefined") {
        return;
      }

      try {
        const leaflet = await loadLeaflet();
        if (!leaflet || cancelled || !mapContainerRef.current) {
          return;
        }

        leafletRef.current = leaflet;
        markerIconRef.current = markerIconRef.current ?? createMarkerIcon(leaflet);

        const map = leaflet.map(mapContainerRef.current, {
          center: [20, 0],
          zoom: 2,
          worldCopyJump: true,
          attributionControl: true,
        });

        leaflet
          .tileLayer(TILE_URL, {
            attribution: TILE_ATTRIBUTION,
            maxZoom: 19,
          })
          .addTo(map);

        const layerGroup = leaflet.layerGroup().addTo(map);

        mapRef.current = map;
        layerGroupRef.current = layerGroup;

        requestAnimationFrame(() => {
          map.invalidateSize();
        });

        if (journeyRef.current) {
          updateMap(journeyRef.current);
        }
      } catch (error) {
        console.error("Failed to initialize map", error);
      }
    };

    void initializeMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      layerGroupRef.current = null;
      markerIconRef.current = null;
      leafletRef.current = null;
    };
  }, [updateMap]);

  useEffect(() => {
    journeyRef.current = journey;
    updateMap(journey);
  }, [journey, updateMap]);

  const runCalculation = useCallback(
    async (origin: string, destination: string, mode: TransportMode) => {
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;
      setLoading(true);
      setErrorMessage(null);

      try {
        const [originPoint, destinationPoint] = await Promise.all([geocodePlace(origin), geocodePlace(destination)]);

        if (!originPoint || !destinationPoint) {
          if (requestIdRef.current === requestId) {
            setJourney(null);
            setErrorMessage("We couldn't locate one of those places. Try refining the city or airport name.");
          }
          return;
        }

        const distanceKm = distanceInKm(originPoint, destinationPoint);
        if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
          if (requestIdRef.current === requestId) {
            setJourney(null);
            setErrorMessage("We couldn't calculate that route. Please try different cities.");
          }
          return;
        }

        const factor = EMISSION_FACTORS[mode] ?? EMISSION_FACTORS.flight;
        const emissionKg = distanceKm * factor;

        if (requestIdRef.current === requestId) {
          setJourney({
            origin: originPoint,
            destination: destinationPoint,
            distanceKm,
            emissionKg,
            mode,
          });
        }
      } catch (error) {
        console.error("Failed to calculate journey emissions", error);
        if (requestIdRef.current === requestId) {
          setJourney(null);
          setErrorMessage("Something went wrong while estimating emissions. Please try again.");
        }
      } finally {
        if (requestIdRef.current === requestId) {
          setLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }
    initializedRef.current = true;
    if (defaultOrigin && defaultDestination) {
      void runCalculation(defaultOrigin, defaultDestination, normalizedModes[0]);
    }
  }, [defaultOrigin, defaultDestination, normalizedModes, runCalculation]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!originInput.trim() || !destinationInput.trim()) {
      setErrorMessage("Enter both an origin and a destination to estimate emissions.");
      setJourney(null);
      return;
    }

    void runCalculation(originInput, destinationInput, selectedMode);
  };

  const distanceMiles = journey ? journey.distanceKm * MILES_PER_KM : 0;
  const selectedModeLabel = getModeLabel(journey?.mode ?? selectedMode);

  const hasJourney = Boolean(journey);
  const emissionsLabel = hasJourney ? `${journey!.emissionKg.toFixed(1)} kg CO₂e` : "—";
  const distanceLabel = hasJourney ? `${journey!.distanceKm.toFixed(0)} km · ${distanceMiles.toFixed(0)} mi` : "—";
  const modeLabel = hasJourney ? getModeLabel(journey!.mode) : "—";
  const emissionFactorLabel = hasJourney ? `${EMISSION_FACTORS[journey!.mode].toFixed(3)} kg/km` : "—";

  return (
    <section style={baseStyles.container} aria-live="polite">
      <div style={isDesktop ? { ...baseStyles.topCard, ...baseStyles.topCardDesktop } : baseStyles.topCard}>
        <div style={baseStyles.sidebar}>
          <header style={baseStyles.header}>
            <h2 style={baseStyles.title}>{title}</h2>
            <p style={baseStyles.subtitle}>
              Compare the footprint of upcoming travel using average emissions data per passenger kilometer. Estimates
              are indicative only.
            </p>
          </header>

          <form style={baseStyles.form} onSubmit={handleSubmit}>
            <div style={baseStyles.fieldGroup}>
              <label style={baseStyles.label} htmlFor="carbon-origin">
                Origin
              </label>
              <input
                id="carbon-origin"
                style={baseStyles.input}
                placeholder="City or airport"
                value={originInput}
                onChange={(event) => setOriginInput(event.target.value)}
              />
            </div>

            <div style={baseStyles.fieldGroup}>
              <label style={baseStyles.label} htmlFor="carbon-destination">
                Destination
              </label>
              <input
                id="carbon-destination"
                style={baseStyles.input}
                placeholder="City or airport"
                value={destinationInput}
                onChange={(event) => setDestinationInput(event.target.value)}
              />
            </div>

            <div style={baseStyles.fieldGroup}>
              <label style={baseStyles.label} htmlFor="carbon-mode">
                Mode of transport
              </label>
              <select
                id="carbon-mode"
                style={baseStyles.select}
                value={selectedMode}
                onChange={(event) => setSelectedMode((event.target.value as TransportMode) ?? normalizedModes[0])}
              >
                {normalizedModes.map((mode) => (
                  <option key={mode} value={mode}>
                    {getModeLabel(mode)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              style={{ ...baseStyles.button, ...baseStyles.buttonWrapper, opacity: loading ? 0.75 : 1 }}
              disabled={loading}
            >
              {loading ? "Calculating…" : "Estimate emissions"}
            </button>

            {errorMessage ? <p style={baseStyles.error}>{errorMessage}</p> : null}
          </form>
        </div>

        <div
          style={
            isDesktop ? { ...baseStyles.resultsColumn, ...baseStyles.resultsColumnDesktop } : baseStyles.resultsColumn
          }
        >
          <div>
            <p style={baseStyles.resultsTitle}>Latest estimate</p>
            <p style={baseStyles.resultsValue}>{emissionsLabel}</p>
            <p style={baseStyles.resultsText}>
              {hasJourney
                ? `Based on ${selectedModeLabel} intensity across ${journey!.distanceKm.toFixed(0)} km.`
                : "Choose a route to preview estimated emissions for your travellers."}
            </p>
          </div>

          <div style={baseStyles.statsList}>
            <div style={baseStyles.statsItem}>
              <p style={baseStyles.statsLabel}>Distance</p>
              <p style={baseStyles.statsValue}>{distanceLabel}</p>
            </div>
            <div style={baseStyles.statsItem}>
              <p style={baseStyles.statsLabel}>Mode</p>
              <p style={baseStyles.statsValue}>{modeLabel}</p>
            </div>
            <div style={baseStyles.statsItem}>
              <p style={baseStyles.statsLabel}>Emission factor</p>
              <p style={baseStyles.statsValue}>{emissionFactorLabel}</p>
            </div>
          </div>

          <p style={baseStyles.resultsFootnote}>
            Results use average emissions factors per passenger-kilometer. Replace with verified sustainability data for
            audited reporting.
          </p>
        </div>
      </div>

      <div style={isDesktop ? { ...baseStyles.mapShell, ...baseStyles.mapShellDesktop } : baseStyles.mapShell}>
        <div ref={mapContainerRef} style={isDesktop ? { ...baseStyles.map, ...baseStyles.mapDesktop } : baseStyles.map} />
      </div>
    </section>
  );
}
