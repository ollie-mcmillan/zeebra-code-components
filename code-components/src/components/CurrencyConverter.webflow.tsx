import { props } from "@webflow/data-types";
import { declareComponent } from "@webflow/react";
import CurrencyConverter from "./CurrencyConverter";

export default declareComponent(CurrencyConverter, {
  name: "Currency Converter",
  description: "Real-time currency converter with exchange rates",
  group: "Marketing",
  props: {
    title: props.Text({
      name: "Title",
      defaultValue: "Currency Converter",
    }),
    defaultFromCurrency: props.Variant({
      name: "Default From Currency",
      options: ["USD", "EUR", "GBP", "CAD", "AUD", "JPY"],
      defaultValue: "USD",
    }),
    defaultToCurrency: props.Variant({
      name: "Default To Currency",
      options: ["USD", "EUR", "GBP", "CAD", "AUD", "JPY"],
      defaultValue: "EUR",
    }),
    showSwapButton: props.Boolean({
      name: "Show Swap Button",
      defaultValue: true,
    }),
  },
  options: {
    ssr: false,
  },
});

