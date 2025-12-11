import { props } from "@webflow/data-types";
import { declareComponent } from "@webflow/react";
import PaymentCostComparator from "./PaymentCostComparator";

export default declareComponent(PaymentCostComparator, {
  name: "Payment Cost Comparator",
  description: "Compare payment processing costs across different providers and see potential savings with Zeebra",
  group: "Marketing",
  props: {
    title: props.Text({
      name: "Title",
      defaultValue: "Compare Payment Processing Costs",
    }),
    subtitle: props.Text({
      name: "Subtitle",
      defaultValue: "See how much you could save with Zeebra",
    }),
    monthlyVolume: props.Number({
      name: "Default Monthly Volume",
      defaultValue: 50000,
    }),
    averageTransaction: props.Number({
      name: "Default Average Transaction",
      defaultValue: 100,
    }),
    showAnnualSavings: props.Boolean({
      name: "Show Annual Savings",
      defaultValue: true,
    }),
  },
  options: {
    ssr: false,
  },
});


