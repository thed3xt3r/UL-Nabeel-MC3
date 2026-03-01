# Frontend Structure

## Overview
The frontend is built with **React + TypeScript** using a modern component-based architecture with Vite as the build tool.

## Directory Structure

```
client/
├── public/
│   └── index.html           # Main HTML entry point
├── src/
│   ├── components/          # React components
│   │   ├── dashboard/       # Dashboard page component
│   │   │   └── Dashboard.tsx
│   │   ├── charts/          # Chart components
│   │   │   ├── BarChartComponent.tsx
│   │   │   └── LineChartComponent.tsx
│   │   └── shared/          # Reusable UI components
│   │       ├── Card.tsx
│   │       ├── LoadingSkeleton.tsx
│   │       └── Tabs.tsx
│   ├── services/            # API service layer
│   │   └── apiService.ts    # API calls and error handling
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts         # All shared types
│   ├── utils/               # Utility functions
│   ├── App.tsx              # Root app component
│   ├── App.css              # App-level styles
│   ├── index.tsx            # React DOM render
│   └── index.css            # Global styles
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript configuration
└── vite.config.ts           # Vite build configuration
```

## Component Architecture

### Dashboard Component (`components/dashboard/Dashboard.tsx`)
- Main page component that manages state
- Fetches data on mount
- Handles tab navigation
- Displays 4 views: Businesses, Residents, Employment, Financial
- Includes sub-components for each view

### Chart Components (`components/charts/`)
- **LineChartComponent**: Time-series data visualization
- **BarChartComponent**: Category comparison visualization
- Reusable with flexible data and configuration

### Shared Components (`components/shared/`)
- **Card**: Summary cards with icon and value
- **Tabs**: Tab navigation component
- **LoadingSkeleton**: Loading state placeholder

## Services

### API Service (`services/apiService.ts`)
Provides typed API methods:
- `ping()` - Health check
- `getEmployerMetrics()` - Employer performance data
- `getAllEmployers()` - List of employers
- `getFinancialHealth()` - Resident financial data
- `getEmploymentPatterns()` - Employment analysis
- `getWageAnalysis()` - Wage comparison data
- `getCostOfLiving()` - Cost of living trends

Error handling with custom `APIError` class.

## Type Definitions

### Data Types (`types/index.ts`)
- `EmployerMetric` - Employer performance metrics
- `FinancialHealth` - Resident financial health
- `EmploymentPattern` - Employment statistics
- `WageAnalysis` - Wage data by education
- `CostOfLiving` - Cost trends over time
- `Employer` - Employer basic info
- `Participant` - Resident/participant info

### UI Types
- `TabType` - Tab identifiers
- `FilterState` - Filter state
- `ChartDataPoint` - Chart data format
- `TimeSeriesData` - Time-series format

## Styling

### CSS Architecture
- **Global Styles** (`index.css`): Base styles, fonts, scrollbar
- **App Styles** (`App.css`): App-level components, animations
- **Tailwind CSS**: Utility-first CSS via CDN
- Component styles: Inline Tailwind classes for scoped styling

## Setup Instructions

1. **Install Dependencies**
   ```bash
   cd client
   npm install
   ```

2. **Install TypeScript & Build Tools**
   ```bash
   npm install --save-dev typescript vite @vitejs/plugin-react
   npm install react react-dom recharts lucide-react
   ```

3. **Development Server**
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:3000` with API proxy to backend

4. **Build for Production**
   ```bash
   npm run build
   ```
   Output in `dist/` directory

5. **Preview Build**
   ```bash
   npm run preview
   ```

## Development Workflow

1. **Create New Component**
   - Add to appropriate folder (`dashboard/`, `charts/`, or `shared/`)
   - Export default component
   - Add TypeScript types

2. **Add Type Definitions**
   - Update `types/index.ts`
   - Export new types

3. **Add API Calls**
   - Add method to `apiService.ts`
   - Use in component via `apiService.methodName()`
   - Handle errors with try/catch

4. **Style Components**
   - Use Tailwind classes for styling
   - Keep component-specific styles in App.css
   - Color palette: blue, green, red, yellow, purple

## Key Features

✅ **TypeScript**: Full type safety across codebase
✅ **Component-Based**: Reusable, composable UI components
✅ **Responsive Design**: Mobile-first with Tailwind CSS
✅ **Error Handling**: Graceful error states with retry
✅ **Loading States**: Skeleton loaders for better UX
✅ **API Integration**: Centralized, typed API service
✅ **Modern Build Tool**: Vite for fast development

## Browser Support

- Chrome/Edge 90+
- Firefox 89+
- Safari 15+
- Modern browsers with ES2020 support

## Performance

- Tree-shaking enabled in build
- Code splitting for optimal bundle size
- Lazy loading ready (can add React.lazy)
- Efficient re-renders with proper memoization
