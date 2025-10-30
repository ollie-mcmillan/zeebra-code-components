# Webflow SE Demo Components

A collection of interactive React components built for Webflow using the Webflow Code Components framework. This demo showcases three fully-functional, production-ready components designed for travel and sustainability-focused websites.

## 🎯 Components

### 1. Carbon Footprint Calculator
Calculate CO₂ emissions for travel routes using real-time geocoding and interactive maps.

**Features:**
- 🌍 Interactive Leaflet map with route visualization
- 📍 Real-time geocoding via OpenStreetMap
- 🚗 Multiple transport modes (flight, rail, car, coach)
- 📱 Fully responsive mobile design
- 🎨 Integrated with Tripfold CSS design system
- ⚡ Client-side rendering for optimal performance

**Props:**
- `title` - Component heading
- `defaultOrigin` - Starting location
- `defaultDestination` - End location
- `allowedModes` - Comma-separated transport modes

### 2. Flight Lookup
Search and display airline routes between airports using the OpenFlights database.

**Features:**
- ✈️ Airport code search (IATA/ICAO)
- 📅 Date-based route filtering
- 📜 Scrollable results with gradient fade effect
- 🎨 Custom scrollbar styling
- 📊 Detailed route information (stops, equipment, codeshare)
- 🔒 Fixed-height container with overflow handling

**Props:**
- `title` - Component heading
- `defaultOrigin` - Default origin airport code
- `defaultDestination` - Default destination airport code
- `defaultDate` - Default travel date
- `maxResults` - Maximum results to display (1-50)

### 3. Pricing Calculator
Interactive ROI estimator for travel program savings.

**Features:**
- 💰 Real-time savings calculation
- 🎚️ Adjustable sliders for all variables
- 📈 Annual vs. 3-year projections
- 💵 Customizable currency symbols
- 🎨 Clean, modern card-based UI
- ⚡ Instant feedback on input changes

**Props:**
- `currencySymbol` - Currency display symbol
- `initialTravelerCount` - Starting number of travelers
- `initialTripsPerTraveler` - Trips per traveler per year
- `initialAverageTripCost` - Average cost per trip
- `platformFee` - Monthly platform fee
- `perTripFee` - Fee per trip
- `savingsRate` - Expected savings rate (decimal)

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Webflow CLI (`@webflow/webflow-cli`)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/ollie-mcmillan/wf-se-demo.git
cd wf-se-demo
```

2. Install root dependencies:
```bash
npm install
```

3. Install component dependencies:
```bash
cd code-components
npm install
```

### Development

#### Local Development Server
Run the components in a local React development environment:

```bash
cd code-components
npm start
```

This will open `http://localhost:3000` with all components rendered for testing.

#### Build for Webflow
Build and share the components with Webflow:

```bash
cd /path/to/wf-se-demo
npx @webflow/webflow-cli library share
```

## 📁 Project Structure

```
wf-se-demo/
├── code-components/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CarbonFootprintCalculator.tsx
│   │   │   ├── CarbonFootprintCalculator.webflow.tsx
│   │   │   ├── FlightLookup.tsx
│   │   │   ├── FlightLookup.webflow.tsx
│   │   │   ├── PricingCalculator.tsx
│   │   │   └── PricingCalculator.webflow.tsx
│   │   ├── tripfold.css          # Design system variables
│   │   ├── App.js
│   │   └── index.js
│   ├── public/
│   ├── package.json
│   └── webflow.json
├── package.json
├── webflow.json
└── README.md
```

## 🎨 Design System

All components utilize the **Tripfold CSS** design system for consistent styling:

- Typography scales (fluid responsive sizing)
- Color tokens
- Component-specific variables (buttons, inputs, cards)
- Grid and spacing utilities
- Border radius and shadow systems

Variables are defined in `code-components/src/tripfold.css` and consumed via CSS custom properties.

## 🔧 Configuration

### Webflow Configuration
The components are configured in `webflow.json`:

```json
{
  "library": {
    "id": "wf-se-demo-components",
    "name": "WF SE Demo Components",
    "components": ["**/*.webflow.@(js|jsx|mjs|ts|tsx)"],
    "sharedDependencies": {
      "@webflow/react": "^1.0.2",
      "@webflow/data-types": "^1.0.2",
      "react": "^19.2.0",
      "react-dom": "^19.2.0"
    }
  }
}
```

### SSR Settings
All components are configured with `ssr: false` for client-side only rendering due to:
- Browser-specific APIs (Leaflet maps, fetch)
- Dynamic user interactions
- External data sources

## 📦 Dependencies

### Core
- `react` ^19.2.0
- `react-dom` ^19.2.0
- `@webflow/react` ^1.0.2
- `@webflow/data-types` ^1.0.2

### Component-Specific
- `leaflet` ^1.9.4 - Interactive maps (Carbon Footprint Calculator)

### Dev Dependencies
- `@webflow/webflow-cli` ^1.8.48
- `react-scripts` 5.0.1
- TypeScript support

## 🌐 API Integrations

### Geocoding
- **Provider:** [geocode.maps.co](https://geocode.maps.co)
- **Usage:** Carbon Footprint Calculator for location lookup
- **Rate Limit:** Public endpoint (consider rate limits for production)

### Map Tiles
- **Provider:** OpenStreetMap
- **Usage:** Carbon Footprint Calculator for route visualization
- **Attribution:** Required for production use

### Route Data
- **Provider:** [OpenFlights](https://github.com/jpatokal/openflights)
- **Usage:** Flight Lookup component
- **Update Frequency:** Community-maintained, updated periodically

## 🎯 Usage in Webflow

1. Share your component library:
```bash
npx @webflow/webflow-cli library share
```

2. In Webflow Designer:
   - Navigate to Add Panel
   - Select "Code Components"
   - Find "WF SE Demo Components"
   - Drag components onto your page

3. Configure via the Settings Panel:
   - Adjust default values
   - Customize text and labels
   - Set transport modes (Carbon Calculator)
   - Configure calculation parameters (Pricing Calculator)

## 🔍 Key Features

### Responsive Design
- Mobile-first approach
- Breakpoint detection (768px)
- Conditional layouts for mobile/desktop
- Touch-friendly interactions

### Accessibility
- Semantic HTML structure
- ARIA labels and live regions
- Keyboard navigation support
- Screen reader friendly

### Performance
- Client-side rendering for interactivity
- Lazy loading of Leaflet maps
- Optimized re-renders with React hooks
- Minimal bundle size

## 🛠️ Development Workflow

### Making Changes
1. Edit component files in `code-components/src/components/`
2. Test locally: `npm start`
3. Build: `npm run build`
4. Share to Webflow: `npx @webflow/webflow-cli library share`

### Adding New Components
1. Create `ComponentName.tsx` (React component)
2. Create `ComponentName.webflow.tsx` (Webflow wrapper)
3. Export and configure props using `@webflow/data-types`
4. Add to `webflow.json` components pattern
5. Test and share

### Git Workflow
```bash
git add .
git commit -m "Description of changes"
git push
```

## 📝 License

This project is for demonstration purposes.

## 👨‍💻 Author

Ollie McMillan - [GitHub](https://github.com/ollie-mcmillan)

## 🤝 Contributing

This is a demo project. For questions or suggestions, please open an issue.

## 📚 Resources

- [Webflow Code Components Documentation](https://docs.developers.webflow.com/)
- [React Documentation](https://react.dev/)
- [Leaflet Documentation](https://leafletjs.com/)
- [OpenFlights Data](https://github.com/jpatokal/openflights)

---

Built with ❤️ for Webflow

