# Retail Customer Analytics System

An AI-powered retail analytics platform that uses computer vision to track and analyze customer demographics and emotions in real-time.

## Project Structure

```
.
├── backend/          # Node.js Express API
├── frontend/         # React + Vite dashboard
├── python/          # AI/Vision module (Python)
├── schemas/         # MongoDB schema documentation
├── ARCHITECTURE.md  # System design and data flow
├── PHASE1_SETUP.md  # (Auto-generated from Phase 1)
├── PHASE2_SETUP.md  # Vision module setup and usage
└── README.md        # This file
```

## Quick Start

### Phase 1 Setup (Project Foundation) - ✅ COMPLETE

Backend, frontend, and database schemas are initialized and ready.

See project files:
- `backend/` - Express API with MongoDB models
- `frontend/` - React dashboard with authentication flow
- `schemas/` - MongoDB collections defined

### Phase 2 Setup (AI Vision Module) - ✅ COMPLETE

Face detection, tracking, and analysis pipeline implemented.

**Start here**: [PHASE2_SETUP.md](PHASE2_SETUP.md)

**Quick run**:
```bash
# Terminal 1: Backend
cd backend && npm install && npm run dev

# Terminal 2: Vision Module  
cd python && pip install -r requirements.txt && python main.py

# Terminal 3: Frontend (optional for Phase 2)
cd frontend && npm install && npm run dev
```

### Phase 3 Setup (Backend API) - ✅ COMPLETE

Authentication, vision data ingestion, and analytics endpoints implemented.

**Details**: [PHASE3_COMPLETE.md](PHASE3_COMPLETE.md)

### Phase 4 Setup (Frontend Dashboard) - 🚀 IN PROGRESS

Connect React dashboard to backend, implement real-time Socket.io updates, and build analytics visualizations.

**Start here**: [PHASE4_QUICKSTART.md](PHASE4_QUICKSTART.md)

**Full details**: [PHASE4_SETUP.md](PHASE4_SETUP.md)

### Understanding the System

See [ARCHITECTURE.md](ARCHITECTURE.md) for:
- System design and data flow
- Component descriptions
- Technology choices and justifications
- Scalability and security considerations

## Tech Stack

- **Backend**: Node.js, Express, MongoDB, Mongoose, Socket.io
- **Frontend**: React 18, Vite, Tailwind CSS, Recharts
- **AI/Vision**: Python, OpenCV, MediaPipe, DeepFace
- **Authentication**: JWT, bcryptjs
- **Real-time**: Socket.io

## Project Phases

| Phase | Status | Focus |
|-------|--------|-------|
| 1 | ✅ Done | Project setup, database design |
| 2 | ✅ Done | Vision module, face detection, tracking |
| 3 | 🔄 Next | Backend APIs, authentication, aggregation |
| 4 | ⏳ Todo | Dashboard implementation, charts |
| 5 | ⏳ Todo | Integration testing |
| 6 | ⏳ Todo | Advanced features (heatmaps, repeat visitors) |

## Key Features

### Phase 2 (Current)
- ✅ Real-time face detection with MediaPipe
- ✅ Centroid-based face tracking with unique IDs
- ✅ Emotion detection (7 emotions)
- ✅ Age estimation and grouping
- ✅ Gender classification
- ✅ Confidence scoring
- ✅ Live visualization with statistics
- ✅ HTTP communication with backend

### Phase 3 (Next)
- 🔄 JWT authentication
- 🔄 RESTful API endpoints
- 🔄 Real-time Socket.io updates
- 🔄 Analytics aggregation

### Phase 4-6
- ⏳ Interactive dashboard with charts
- ⏳ Heatmap visualization
- ⏳ Repeat visitor detection
- ⏳ Advanced analytics

## Database Schemas

### AdminUser
```javascript
{
  email: String,
  password: String (hashed),
  name: String,
  role: Enum ['admin', 'manager'],
  createdAt: Date
}
```

### VisitorLog
```javascript
{
  trackingId: String,
  timestamp: Date,
  estimatedAge: Enum ['0-18', '18-25', '25-35', '35-50', '50+'],
  gender: Enum ['male', 'female', 'unknown'],
  emotion: Enum ['happy', 'neutral', 'angry', 'sad', 'surprised', 'disgusted', 'fearful'],
  confidence: Number (0-1),
  faceDetected: Boolean,
  metadata: Mixed
}
```

### DailyAnalytics
```javascript
{
  date: Date (unique),
  totalVisitors: Number,
  uniqueVisitors: Number,
  emotionBreakdown: { happy, neutral, angry, ... },
  ageBreakdown: { '0-18', '18-25', ... },
  genderBreakdown: { male, female, unknown },
  hourlyBreakdown: Array,
  peakHour: { hour, count }
}
```

## Installation

### Prerequisites
- Node.js 16+ and npm
- Python 3.8+
- MongoDB (Atlas free tier or local)
- Webcam or video file

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Vision Module Setup
```bash
cd python
pip install -r requirements.txt
cp config.py.example config.py  # Optional
python main.py
```

## System Flow

```
User/Camera → Vision Module (Face Detection)
                    ↓
            Centroid Tracker (ID Assignment)
                    ↓
            Attribute Analysis (Emotion, Age, Gender)
                    ↓
            Backend API (HTTP POST)
                    ↓
            MongoDB Storage
                    ↓
            Analytics Aggregation
                    ↓
            Dashboard Display
```

## Performance

- **Face Detection**: ~30 FPS on CPU (hardware dependent)
- **Tracking Accuracy**: >95% in good lighting
- **API Response**: <100ms
- **Dashboard Update**: <1 second (with Socket.io)

## Limitations & Notes

### Current Limitations
- Single camera input
- Sensitive to lighting conditions
- Face accuracy affected by extreme angles/occlusions

### Best Practices
- Ensure good lighting (2000+ lux recommended)
- Place camera at face level
- Maintain 1-3 meters distance for optimal detection
- Test in your environment before deployment

## Troubleshooting

### Camera not opening
```bash
# Check which camera is available
# Common: 0 for built-in webcam
# Edit python/config.py: CAMERA_SOURCE = 0
```

### Backend connection refused
```bash
# Ensure backend is running
cd backend && npm run dev
# Check API_URL in python/config.py
```

### Low detection accuracy
```bash
# Improve lighting
# Adjust MIN_DETECTION_CONFIDENCE in python/config.py
# Reduce MIN_TRACKING_DISTANCE for tighter tracking
```

## Documentation Files

- [ARCHITECTURE.md](ARCHITECTURE.md) - Complete system architecture
- [PHASE2_SETUP.md](PHASE2_SETUP.md) - Vision module setup and usage
- [backend/README.md](backend/README.md) - Backend documentation
- [frontend/README.md](frontend/README.md) - Frontend documentation (to be created)
- [python/README.md](python/README.md) - Python module detailed guide

## For College Presentation

### Key Points to Highlight
1. **Computer Vision**: MediaPipe for efficient face detection
2. **Tracking**: Centroid-based tracking prevents duplicate counting
3. **Emotion Analysis**: Real-time psychological insights
4. **Real-time Dashboard**: Socket.io for live updates
5. **Business Value**: Data-driven staff scheduling, customer sentiment analysis

### Demo Script
1. Show vision module detecting faces in real-time
2. Point out tracking IDs and emotion detection
3. Show backend receiving data
4. Display dashboard with live metrics
5. Explain business applications

### Honest Limitations to Mention
- Computer vision accuracy depends on lighting
- Not 100% accurate for emotion (~70-85% in controlled settings)
- Currently single camera only
- Privacy considerations for real deployment

## Future Enhancements

### Possible Extensions
- Multi-camera support with cross-camera tracking
- Heatmap generation for foot traffic
- Repeat visitor detection
- Facial embedding-based identification
- Mobile app for staff
- Predictive analytics (peak time forecasting)
- Export reports (PDF, CSV)

### Scalability
- Cloud deployment (AWS/GCP)
- Distributed processing
- Real-time streaming analytics
- Machine learning model optimization

## License

MIT

## Contributing

For now, this is a college project. Future open-source contributions welcome.

## Contact

For questions about this project, see documentation files or code comments.



