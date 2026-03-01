# Engagement, Ohio Analytics Platform

A comprehensive full-stack data visualization and analytics platform for tracking employment, housing, and participant engagement metrics in Engagement, Ohio. Built with Node.js/Express backend, React/TypeScript frontend, and PostgreSQL database.

## 📋 Table of Contents

- [Overview](#overview)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Database Setup](#database-setup)
- [API Endpoints](#api-endpoints)
- [Features](#features)
- [Development](#development)

## Overview

This project provides an integrated platform for analyzing and visualizing data related to:
- **Employers**: Business locations, job opportunities, and financial health
- **Participants**: Employment tracking, housing, financial journals, and activity logs
- **Housing**: Apartment inventory, building information, and rental costs
- **Financial Metrics**: Health indicators and performance analytics

The platform combines geospatial data (point and polygon geometries) with temporal activity logs to provide comprehensive engagement analytics.

## Project Structure

```
UL-Nabeel-MC3/
├── backend/                          # Node.js/Express Server
│   ├── src/
│   │   ├── db.js                    # Database connection pool
│   │   ├── routes.js                # Route definitions
│   │   ├── controllers/             # Business logic handlers
│   │   │   ├── EmployerController.js
│   │   │   └── ParticipantController.js
│   │   ├── models/                  # Database models
│   │   │   ├── Employer.js
│   │   │   ├── Participant.js
│   │   │   ├── FinancialJournal.js
│   │   │   └── ParticipantStatusLog.js
│   │   └── services/                # Business services
│   │       ├── EmployerService.js
│   │       └── ParticipantService.js
│   └── package.json
├── client/                           # React/TypeScript Frontend
│   ├── src/
│   │   ├── App.tsx                  # Main application component
│   │   ├── components/
│   │   │   ├── charts/              # Chart components (Recharts, D3)
│   │   │   ├── dashboard/           # Dashboard layouts
│   │   │   └── shared/              # Reusable UI components
│   │   ├── services/
│   │   │   └── apiService.ts        # API client
│   │   ├── types/
│   │   │   └── index.ts             # TypeScript type definitions
│   │   └── utils/                   # Utility functions
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js           # Tailwind CSS configuration
│   └── postcss.config.js
├── db/                              # Database & Data Loading
│   ├── schema.sql                   # PostgreSQL schema definitions
│   ├── data_loader.py               # Python script to load CSV data
│   ├── load_data.bat.sh             # Batch script to automate data loading
│   ├── Makefile                     # Make commands for setup
│   └── Datasets/
│       ├── Activity Logs/           # ParticipantStatusLogs CSV files
│       ├── Attributes/              # Attribute data files
│       ├── Journals/                # Financial journal data
│       └── converted/               # Converted data formats
├── server.js                        # Express server entry point
├── package.json                     # Root package dependencies
├── .env.example                     # Environment variables template
└── README.md                        # This file
```

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express 5.2
- **Database**: PostgreSQL 12+
- **ORM/Query Builder**: node-pg
- **Environment**: dotenv

### Frontend
- **Framework**: React 18.2
- **Language**: TypeScript 5.2
- **Build Tool**: Vite 7.3
- **Styling**: Tailwind CSS 3.3
- **Charting**: Recharts, D3.js
- **Icons**: Lucide-react
- **UI Components**: Custom + Lucide icons

### Database
- **Engine**: PostgreSQL with spatial support
- **Data Types**: POINT (geospatial), POLYGON (geospatial), TEXT, TIMESTAMP, DOUBLE PRECISION, INTEGER
- **Data Format**: CSV imports via Python loader

### Development
- **Backend Dev**: Nodemon (auto-reload)
- **Code Quality**: TypeScript type checking
- **Package Management**: npm

## Prerequisites

- **Node.js**: v16 or higher
- **npm**: v8 or higher
- **PostgreSQL**: v12 or higher
- **Python**: v3.8+ (for data loading scripts)
- **Git**: For version control

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/thed3xt3r/UL-Nabeel-MC3.git
cd UL-Nabeel-MC3
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
cd ..
```

### 4. Install Database Dependencies (Optional)

The Python data loader may have additional requirements. Install via:

```bash
pip install -r db/requirements.txt  # if requirements.txt exists
```

Or manually:

```bash
pip install psycopg2-binary pandas
```

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=engagement_ohio
DB_USER=postgres
DB_PASSWORD=your_password_here

# Optional: Frontend proxy (for development)
VITE_API_URL=http://localhost:3001
```

Alternatively, copy from the template:

```bash
cp .env.example .env
# Edit .env with your configuration
```

### Database Connection

Update the PostgreSQL credentials in `.env` to match your local PostgreSQL setup.

## Running the Application

### Development Mode

#### Terminal 1: Start Backend Server

```bash
npm run dev
```

The backend will start on `http://localhost:3001` with automatic reloading via nodemon.

#### Terminal 2: Start Frontend Development Server

```bash
cd client
npm run dev
```

The frontend will start on `http://localhost:5173` (or another available port).

### Production Mode

#### Build Frontend

```bash
cd client
npm run build
npm run preview
cd ..
```

#### Start Backend

```bash
npm start
```

## Database Setup

### 1. Create Database

```bash
createdb engagement_ohio
```

Or via PostgreSQL:

```sql
CREATE DATABASE engagement_ohio;
```

### 2. Load Schema

```bash
psql -U postgres -d engagement_ohio -f db/schema.sql
```

### 3. Load Data

**Option A: Using Python Script**

```bash
python db/data_loader.py
```

**Option B: Using Make (if available)**

```bash
cd db
make load-data
cd ..
```

**Option C: Using Batch Script (Windows)**

```bash
db/load_data.bat.sh
```

### Tables Created

- `buildings`: Spatial data for buildings (POLYGON geometry)
- `apartments`: Rental units with locations (POINT geometry)
- `employers`: Business locations (POINT geometry)
- `jobs`: Job listings with employment details
- `participants`: Individual participant records
- `participantstatus`: Activity/status logs (imported from CSV files)
- `financialjournal`: Financial transaction records

## API Endpoints

### Health Check

```
GET /api/ping
Response: { status: 'OK', timestamp: '2026-03-01T...' }
```

### Employer Endpoints

```
GET /api/employers/metrics           # Get aggregated employer metrics
GET /api/employers                   # List all employers
GET /api/employers/:id               # Get employer details
GET /api/employers/:id/jobs          # Get jobs for an employer
GET /api/financial/health            # Get financial health metrics
```

### Participant Endpoints

```
GET /api/participants                # List all participants
GET /api/participants/:id            # Get participant details
```

## Features

### Current Features
- ✅ Backend API for employers, participants, and financial data
- ✅ PostgreSQL database with spatial data support
- ✅ React-based frontend with TypeScript
- ✅ Data visualization components (Recharts, D3)
- ✅ Responsive dashboard layout (Tailwind CSS)
- ✅ CSV data import pipeline
- ✅ Activity log tracking
- ✅ Financial health metrics

### Dashboard Components
- Employer metrics and analytics
- Participant engagement tracking
- Financial health indicators
- Job availability visualization
- Geographic data visualization (POINT/POLYGON)
- Status/activity time series

## Development

### Code Organization

- **Controllers**: Handle HTTP requests and responses
- **Models**: Database queries and data access
- **Services**: Business logic and data transformation
- **Routes**: API endpoint definitions
- **Components**: React UI components
- **Services (Frontend)**: API client and data fetching

### Building & Optimization

#### Backend
```bash
npm run start      # Production run
npm run dev        # Development with auto-reload
npm run test       # Run tests
```

#### Frontend
```bash
cd client
npm run dev        # Development server
npm run build      # Production build (outputs to dist/)
npm run preview    # Preview production build locally
npm run type-check # TypeScript type checking
```

### Database Utilities

The `db/Makefile` provides helpful commands:

```bash
cd db
make schema       # Create schema
make load-data    # Load all CSV data
make clean        # Clean up temporary files
```

## Troubleshooting

### Database Connection Issues

**Error**: `Cannot connect to PostgreSQL`

- Verify PostgreSQL is running: `psql --version`
- Check connection settings in `.env`
- Ensure `engagement_ohio` database exists
- Verify user has necessary permissions:
  ```sql
  ALTER USER postgres WITH PASSWORD 'your_password';
  ```

### Frontend API Calls Fail

**Error**: `CORS errors` or `Cannot reach API`

- Verify backend is running on port 3001
- Check `proxy` setting in `client/package.json`
- Ensure `VITE_API_URL` is correct in `.env`

### Build Issues

**Error**: `TypeScript compilation failed`

```bash
cd client
npm run type-check  # Check for type errors
npm install         # Reinstall dependencies
npm run build       # Retry build
```

---

**Repository**: [thed3xt3r/UL-Nabeel-MC3](https://github.com/thed3xt3r/UL-Nabeel-MC3)  
**Version**: 1.0.0  
**License**: ISC