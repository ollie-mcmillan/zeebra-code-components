import { props } from "@webflow/data-types";
import { declareComponent } from "@webflow/react";
import CarbonFootprintCalculator from "./CarbonFootprintCalculator";

export default declareComponent(CarbonFootprintCalculator, {
  name: "Carbon Footprint Calculator",
  description: "Estimate CO₂ emissions between two locations using average intensity data and OpenStreetMap.",
  group: "Marketing",
  props: {
    title: props.Text({
      name: "Title",
      defaultValue: "Estimate your trip emissions",
    }),
    defaultOrigin: props.Text({
      name: "Default Origin",
      defaultValue: "San Francisco, CA",
    }),
    defaultDestination: props.Text({
      name: "Default Destination",
      defaultValue: "New York, NY",
    }),
    allowedModes: props.Text({
      name: "Allowed Modes",
      tooltip: "Comma separated list of transport modes (flight, rail, car, coach).",
      defaultValue: "flight, rail, car",
    }),
  },
  options: {
    ssr: false,
  },
});
