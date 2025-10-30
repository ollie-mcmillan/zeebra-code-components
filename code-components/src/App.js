import "./App.css";
import CarbonFootprintCalculator from "./components/CarbonFootprintCalculator";
import FlightLookup from "./components/FlightLookup";

function App() {
  return (
    <main className="app-shell">
      <div className="demo-column">
        <CarbonFootprintCalculator
          title="Estimate travel emissions"
          defaultOrigin="San Francisco"
          defaultDestination="London"
          allowedModes="flight, rail, car, coach"
        />
        <FlightLookup
          title="Find recent flights"
          defaultOrigin="SFO"
          defaultDestination="JFK"
          defaultDate={new Date().toISOString().slice(0, 10)}
          maxResults={15}
        />
      </div>
    </main>
  );
}

export default App;
