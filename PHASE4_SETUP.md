# Phase 4: Frontend Dashboard Integration & Real-Time Updates

## Status: 🚀 IN PROGRESS

Implement the React dashboard UI with real-time Socket.io integration, authentication flows, and live analytics visualization.

---

## Objectives

1. **Frontend UI Components** - Build dashboard components for analytics visualization
2. **API Integration** - Connect React app to Node.js backend endpoints
3. **Real-Time Updates** - Implement Socket.io for live visitor data
4. **Authentication Flow** - Implement login/signup pages with JWT token management
5. **Live Analytics** - Display real-time metrics with updates

---

## What Will Be Built

### 1. Authentication System (Frontend)

**Files to update**:
- `src/pages/Login.jsx` - Login page with email/password form
- `src/utils/apiClient.js` - API client with token management

**Features**:
- Login form with error handling
- Token storage in localStorage
- Automatic token refresh
- Protected routes with redirect to login

### 2. Dashboard Components

**Files to create/update**:
- `src/pages/Dashboard.jsx` - Main dashboard layout
- `src/components/MetricCard.jsx` - Display key metrics (already exists)
- `src/components/VisitorCount.jsx` - Live visitor counter
- `src/components/EmotionChart.jsx` - Emotion breakdown chart
- `src/components/DemographicsChart.jsx` - Age/gender demographics
- `src/components/PeakHoursChart.jsx` - Hourly breakdown

**Features**:
- Real-time metric updates via Socket.io
- Responsive grid layout using Tailwind CSS
- Color-coded emotion status
- Interactive charts for analytics

### 3. Socket.io Integration

**File**: `src/hooks/useSocket.js` (already exists, needs enhancement)

**Features**:
- Connect to backend on app load
- Listen for new visitor events
- Auto-reconnect on disconnect
- Broadcast metric updates to components

### 4. API Client Enhancement

**File**: `src/utils/apiClient.js`

**Endpoints to implement**:
- `POST /api/auth/login` - Get JWT token
- `POST /api/auth/signup` - Create new admin
- `GET /api/auth/me` - Get current user
- `GET /api/analytics/today` - Get today's metrics
- `GET /api/analytics/peak-hours` - Get hourly breakdown
- `GET /api/analytics/demographics` - Get demographic data

---

## System Flow

```
┌─────────────────────────────────────────────────────────┐
│                  React Dashboard                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Login      │  │   Dashboard  │  │   Charts     │  │
│  │   Page       │  │   Layout     │  │   & Metrics  │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │                 │                  │          │
│         └─────────────────┼──────────────────┘          │
│                           │                             │
│                    useSocket + useAuth                  │
│                           │                             │
└───────────────────────────┼─────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
    JWT Auth          REST API          Socket.io
    (Token)          (Analytics)        (Live Data)
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
                ┌───────────▼──────────┐
                │   Node.js Backend    │
                │   + MongoDB          │
                └──────────────────────┘
```

---

## Implementation Steps

### Step 1: Setup Environment
```bash
cd frontend
npm install
```

### Step 2: Configure API Client
Update `src/utils/apiClient.js` with:
- Base URL to backend
- Token management
- Error handling

### Step 3: Implement Auth Pages
- Create Login page with form validation
- Add token storage logic
- Implement protected routes

### Step 4: Build Dashboard Layout
- Create responsive grid
- Add Sidebar navigation
- Implement header with user info

### Step 5: Add Charts & Metrics
- Install chart library (recharts or chart.js)
- Create visualization components
- Wire up real-time data

### Step 6: Integrate Socket.io
- Enhance useSocket hook
- Listen for visitor events
- Update metrics in real-time

### Step 7: Test Full Integration
- Login flow
- Data fetching
- Real-time updates
- Error handling

---

## File Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Login.jsx          ← Auth page
│   │   └── Dashboard.jsx      ← Main dashboard
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Sidebar.jsx
│   │   ├── MetricCard.jsx
│   │   ├── VisitorCount.jsx   ← NEW
│   │   ├── EmotionChart.jsx   ← NEW
│   │   ├── DemographicsChart.jsx ← NEW
│   │   └── PeakHoursChart.jsx ← NEW
│   ├── hooks/
│   │   ├── useSocket.js       ← Enhance
│   │   └── useAuth.js         ← NEW
│   ├── utils/
│   │   └── apiClient.js       ← Enhance
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## Required Dependencies

```json
{
  "dependencies": {
    "react": "^18.x",
    "react-dom": "^18.x",
    "react-router-dom": "^6.x",
    "socket.io-client": "^4.x",
    "axios": "^1.x",
    "recharts": "^2.x"
  },
  "devDependencies": {
    "vite": "^4.x",
    "tailwindcss": "^3.x",
    "autoprefixer": "^10.x",
    "postcss": "^8.x"
  }
}
```

---

## Next Steps

1. **START**: Read [PHASE4_QUICKSTART.md](PHASE4_QUICKSTART.md) for quick setup commands
2. Run backend server (from Phase 3)
3. Run vision module (from Phase 2)
4. Start frontend development server
5. Test login → Dashboard → Real-time updates

---

## Success Criteria

- ✅ User can login with JWT token
- ✅ Dashboard displays today's analytics
- ✅ Real-time visitor counter updates via Socket.io
- ✅ Charts show emotion, age, gender breakdowns
- ✅ Peak hours chart updates live
- ✅ Responsive design works on mobile/tablet
- ✅ Error handling and edge cases covered
- ✅ Full end-to-end testing complete

---

## Phase 4 Completion Checklist

When complete, create `PHASE4_COMPLETE.md` documenting:
- All components implemented
- Features working end-to-end
- Screenshots/demo links
- Any known issues or limitations
