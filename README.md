# Zeebra Code Components

A collection of Webflow code components built with React and TypeScript.

## Project Structure

```
zeebra-code-components/
├── code-components/          # Main React project with Webflow components
│   ├── src/
│   │   └── components/      # React components and their Webflow definitions
│   ├── package.json         # Project dependencies and scripts
│   └── webflow.json         # Webflow library configuration
├── docs/                    # Reference documentation
│   └── webflow-llms.txt     # Webflow Developer Documentation reference
└── README.md                # This file
```

## Getting Started

All development happens in the `code-components/` directory. Navigate there to get started:

    ```bash
cd code-components
npm install
npm start
```

## Webflow Code Components

This project uses the [Webflow Developer Documentation](https://developers.webflow.com/llms.txt) as the primary reference. A local copy is available at [`docs/webflow-llms.txt`](./docs/webflow-llms.txt) for offline access.

### Sharing Components to Webflow

From the `code-components/` directory:

```bash
npx webflow library share
```

This will bundle and publish your component library to your Webflow workspace.

## Components

- **PricingTiers** - Display pricing plans with features, annual/monthly toggle, and customizable tiers
- **TransactionFeeCalculator** - Interactive calculator showing transaction fees and net amount received
- **CurrencyConverter** - Real-time currency converter with exchange rates and swap functionality

## Documentation

- [Webflow Code Components Documentation](./docs/webflow-llms.txt) - Complete reference
- [code-components README](./code-components/README.md) - React app setup and scripts
