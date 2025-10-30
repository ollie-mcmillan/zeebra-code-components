import PricingCalculator from "./PricingCalculator";
import { props } from "@webflow/data-types";
import { declareComponent } from "@webflow/react";

export default declareComponent(PricingCalculator, {
  name: "Pricing Calculator",
  description: "Interactive ROI estimator for travel program savings.",
  group: "Marketing",
  options: {
    ssr: false,
  },
  props: {
    currencySymbol: props.Text({
      name: "Currency Symbol",
      defaultValue: "$",
    }),
    initialTravelerCount: props.Number(
      {
        name: "Starting Traveler Count",
        defaultValue: 120,
        min: 1,
        max: 2000,
        step: 1,
      } as any,
    ),
    initialTripsPerTraveler: props.Number(
      {
        name: "Trips per Traveler (Yearly)",
        defaultValue: 4,
        min: 1,
        max: 20,
        step: 1,
      } as any,
    ),
    initialAverageTripCost: props.Number(
      {
        name: "Average Trip Cost",
        defaultValue: 850,
        min: 50,
        max: 5000,
        step: 10,
      } as any,
    ),
    platformFee: props.Number(
      {
        name: "Platform Fee (Monthly)",
        defaultValue: 499,
        min: 0,
        max: 5000,
        step: 1,
      } as any,
    ),
    perTripFee: props.Number(
      {
        name: "Per Trip Fee",
        defaultValue: 12,
        min: 0,
        max: 200,
        step: 1,
      } as any,
    ),
    savingsRate: props.Number(
      {
        name: "Savings Rate",
        defaultValue: 0.18,
        min: 0,
        max: 0.5,
        step: 0.01,
        helperText: "Decimal representation (0.18 = 18% of travel spend saved).",
      } as any,
    ),
  },
});
