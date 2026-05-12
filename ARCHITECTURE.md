# System Architecture

This document describes the complete architecture of the Retail Customer Analytics System.

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Retail Analytics System                      │
└─────────────────────────────────────────────────────────────────┘
         │                      │                      │
         ▼                      ▼                      ▼
    ┌─────────┐           ┌──────────┐         ┌─────────────┐
    │ Python  │           │ Node.js  │         │   React     │
    │ Vision  │◄────────►│ Backend  │◄───────►│ Dashboard   │
    │ Module  │  HTTP    │  API     │  REST   │             │
    └─────────┘           └──────────┘         └─────────────┘
         │                      │
         │            MongoDB   │
         │            Storage   │
         │                      ▼
         └─────────────► ┌──────────────┐
                        │  Analytics   │
                        │  Database    │
                        └──────────────┘
```

## Component Layers

### 1. AI/Vision Layer (Python)

**Purpose**: Capture, analyze, and extract insights from video feeds

**Components**:

- **VisionPipeline** (`main.py`)
  - Orchestrates the entire vision processing flow
  - Manages camera input
  - Coordinates detection, tracking, and analysis
  - Sends data to backend

- **FaceDetector** (`face_detector.py`)
  - Uses MediaPipe for fast face detection
  - Returns bounding boxes and confidence scores
  - Handles coordinate conversion (relative to absolute)
  - Provides visualization utilities

- **CentroidTracker** (`centroid_tracker.py`)
  - Assigns unique IDs to detected faces
  - Tracks faces across frames using centroid-based matching
  - Handles face appearance/disappearance logic
  - Prevents double-counting of the same person

- **AttributeAnalyzer** (`attribute_analyzer.py`)
  - Analyzes face regions using DeepFace
  - Extracts emotion, age, gender
  - Computes confidence scores
  - Maps values to standard categories

- **BackendClient** (`backend_client.py`)
  - HTTP client for REST API communication
  - Formats visitor data according to API schema
  - Handles connection errors gracefully
  - Implements retry logic (future enhancement)

**Data Flow**:
```
Video Frame → FaceDetector → Bboxes → CentroidTracker → ObjectIDs
                                            ↓
                                    AttributeAnalyzer → Attributes
                                            ↓
                                    BackendClient → API POST
                                            ↓
                                         Backend
```

### 2. Backend Layer (Node.js + Express)

**Purpose**: Ingest, validate, aggregate, and serve analytics data

**Components**:

- **Authentication Service** (Phase 3)
  - JWT-based authentication
  - Admin user management
  - Route protection

- **Vision Data Ingestion** (Phase 3)
  - `POST /api/vision/log` endpoint
  - Validates incoming visitor data
  - Stores raw visitor logs in VisitorLog collection
  - Triggers aggregation updates

- **Analytics Service** (Phase 3)
  - Aggregates VisitorLog data into DailyAnalytics
  - Provides endpoints for dashboard queries
  - Computes peak hours, emotion breakdowns, demographics
  - Enables real-time updates via Socket.io

**Database Models**:

```
┌────────────────┐    ┌──────────────┐    ┌──────────────────┐
│   AdminUser    │    │ VisitorLog   │    │ DailyAnalytics   │
├────────────────┤    ├──────────────┤    ├──────────────────┤
│ _id            │    │ _id          │    │ _id              │
│ email          │    │ trackingId   │    │ date             │
│ password       │    │ timestamp    │    │ totalVisitors    │
│ name           │    │ estimatedAge │    │ uniqueVisitors   │
│ role           │    │ gender       │    │ emotionBreakdown │
│ createdAt      │    │ emotion      │    │ ageBreakdown     │
│                │    │ confidence   │    │ genderBreakdown  │
│                │    │ faceDetected │    │ hourlyBreakdown  │
│                │    │ metadata     │    │ peakHour         │
│                │    │              │    │ createdAt        │
└────────────────┘    └──────────────┘    └──────────────────┘
```

**API Endpoints** (to be implemented in Phase 3):

```
Authentication:
  POST   /api/auth/signup          - Register new admin
  POST   /api/auth/login           - Login admin
  GET    /api/auth/me              - Get current user
  POST   /api/auth/logout          - Logout

Vision Ingestion:
  POST   /api/vision/log           - Log visitor data
  GET    /api/vision/logs          - Get all logs (with filters)

Analytics:
  GET    /api/analytics/today      - Today's metrics
  GET    /api/analytics/peak-hours - Peak hours analysis
  GET    /api/analytics/date-range - Date range analysis
  GET    /api/analytics/demographics - Demographic breakdown
```

### 3. Frontend Layer (React + Vite)

**Purpose**: Provide a real-time, interactive dashboard for analytics

**Components**:

- **Pages**
  - `Login` - Authentication UI
  - `Dashboard` - Main analytics dashboard

- **Components**
  - `Sidebar` - Navigation
  - `Header` - Top bar with logout
  - `MetricCard` - KPI display
  - Charts (to be implemented) - Visualization

- **Utilities**
  - `apiClient` - Axios instance with auth interceptor
  - `useSocket` - Socket.io real-time connection hook

**Features**:
- JWT-based authentication
- Real-time updates via Socket.io
- Responsive design with Tailwind CSS
- Professional UI with Recharts for visualizations

## Data Flow Example

### Scenario: Customer walks into store

1. **Python Vision Module**
   ```
   Frame captured → Face detected → Assigned ID #1 → Emotion: happy
   → Age: 28 (group: 25-35) → Gender: male → Confidence: 0.92
   → Format JSON → Send to backend
   ```

2. **Backend Processing**
   ```
   Receive POST /api/vision/log
   → Validate data
   → Store in VisitorLog collection
   → Update DailyAnalytics aggregation
   → Broadcast update via Socket.io
   ```

3. **Frontend Update**
   ```
   Receive Socket.io event
   → Update dashboard metrics
   → Refresh charts
   → User sees new visitor count, emotion breakdown, etc.
   ```

## Technology Justifications

### Why MediaPipe?
- Lightweight and fast (~30 FPS on CPU)
- Multi-face detection in single shot
- No complex post-processing needed
- Official support and documentation

### Why DeepFace?
- Comprehensive attribute analysis (emotion, age, gender)
- Works with single face crops
- Robust to variations in appearance
- Easy integration with OpenCV

### Why Centroid Tracking?
- Simple and efficient
- Works well for retail scenarios
- Scales with number of faces
- Easy to tune for specific environments

### Why Express + MongoDB?
- Lightweight and scalable
- Schema flexibility for edge cases
- Native JSON support
- Easy Socket.io integration for real-time updates

### Why React + Vite?
- Fast development experience with HMR
- Excellent for dashboards
- Rich component ecosystem
- Good performance for real-time updates

## Scalability Considerations

### Current Limitations
- Single camera input
- Local processing only
- No distributed tracking across cameras
- In-memory statistics

### Future Enhancements
- Multi-camera support with cross-camera tracking
- Cloud-based processing
- Distributed face embedding storage
- Advanced heatmap generation
- ML-based repeat visitor detection
- Edge device deployment

## Security Considerations

### Current Implementation
- JWT authentication (to be implemented)
- API endpoint protection (to be implemented)
- CORS handling
- Input validation

### Future Enhancements
- Rate limiting
- Data encryption
- Audit logging
- Privacy-preserving anonymization
- GDPR compliance features

## Performance Metrics

### Target Performance
- Face detection: ~30 FPS
- Tracking accuracy: >95% in good lighting
- API response time: <100ms
- Dashboard update latency: <1 second

### Resource Usage
- Python module: ~200-400 MB RAM
- Backend: ~100-150 MB RAM
- Frontend: ~50 MB initial load

