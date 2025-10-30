import { props } from "@webflow/data-types";
import { declareComponent } from "@webflow/react";
import FlightLookup from "./FlightLookup";

export default declareComponent(FlightLookup, {
  name: "Flight Lookup",
  description: "Search upcoming flights between two airports using OpenFlights route data.",
  group: "Data",
  props: {
    title: props.Text({
      name: "Title",
      defaultValue: "Find upcoming flights",
    }),
    defaultOrigin: props.Text({
      name: "Default Origin",
      defaultValue: "SFO",
    }),
    defaultDestination: props.Text({
      name: "Default Destination",
      defaultValue: "JFK",
    }),
    defaultDate: props.Text({
      name: "Default Date",
      defaultValue: new Date().toISOString().slice(0, 10),
    }),
    maxResults: props.Number({
      name: "Maximum Results",
      defaultValue: 20,
      min: 1,
      max: 50,
    }),
  },
  options: {
    ssr: false,
  },
});
