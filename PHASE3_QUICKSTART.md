# Phase 3: Backend API Implementation - Quick Start

## Overview

Phase 3 implements the complete backend REST API with:
- ✅ JWT authentication (signup, login, logout)
- ✅ Vision data ingestion endpoint
- ✅ Analytics aggregation
- ✅ Query endpoints for dashboard
- ✅ Real-time Socket.io updates

## Quick Setup

### 1. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/retail_analytics?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_min_32_chars_recommended
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Replace with your actual MongoDB URI and set a secure JWT_SECRET.

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Backend Server

```bash
npm run dev
```

Expected output:
```
Server running on port 5000
Environment: development
```

## API Endpoints

### Authentication

**POST /api/auth/signup** - Register new admin
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123",
    "name": "Admin User"
  }'
```

**POST /api/auth/login** - Get JWT token
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

**GET /api/auth/me** - Get current user
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Vision Data

**POST /api/vision/log** - Send visitor data (from Python module)
```bash
curl -X POST http://localhost:5000/api/vision/log \
  -H "Content-Type: application/json" \
  -d '{
    "trackingId": "1",
    "timestamp": "2024-05-12T10:30:45.123Z",
    "emotion": "happy",
    "estimatedAge": "25-35",
    "gender": "male",
    "confidence": 0.92,
    "faceDetected": true,
    "metadata": {}
  }'
```

**GET /api/vision/logs** - Get logs (auth required)
```bash
curl -X GET "http://localhost:5000/api/vision/logs?limit=10&skip=0" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Analytics

**GET /api/analytics/today** - Today's metrics
```bash
curl -X GET http://localhost:5000/api/analytics/today \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**GET /api/analytics/peak-hours** - Hourly breakdown
```bash
curl -X GET http://localhost:5000/api/analytics/peak-hours \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**GET /api/analytics/date-range** - Date range analytics
```bash
curl -X GET "http://localhost:5000/api/analytics/date-range?startDate=2024-05-10&endDate=2024-05-12" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**GET /api/analytics/demographics** - Demographic breakdown
```bash
curl -X GET http://localhost:5000/api/analytics/demographics \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**GET /api/analytics/summary** - Weekly summary
```bash
curl -X GET http://localhost:5000/api/analytics/summary \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Complete Workflow

### 1. Register Admin User
```bash
SIGNUP_RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123",
    "name": "Admin"
  }')

TOKEN=$(echo $SIGNUP_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Token: $TOKEN"
```

### 2. Send Visitor Data (from Vision Module)
The Python vision module sends data automatically. Or manually:
```bash
curl -X POST http://localhost:5000/api/vision/log \
  -H "Content-Type: application/json" \
  -d '{
    "trackingId": "1",
    "timestamp": "2024-05-12T14:30:45.123Z",
    "emotion": "happy",
    "estimatedAge": "25-35",
    "gender": "male",
    "confidence": 0.92,
    "faceDetected": true
  }'
```

### 3. Query Analytics (with token)
```bash
curl -X GET http://localhost:5000/api/analytics/today \
  -H "Authorization: Bearer $TOKEN"
```

## MongoDB Collections

### AdminUser
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  name: String,
  role: Enum ['admin', 'manager'],
  createdAt: Date
}
```

### VisitorLog
```javascript
{
  _id: ObjectId,
  trackingId: String,
  timestamp: Date (indexed),
  emotion: String,
  estimatedAge: String,
  gender: String,
  confidence: Number (0-1),
  faceDetected: Boolean,
  metadata: Mixed
}
```

### DailyAnalytics
```javascript
{
  _id: ObjectId,
  date: Date (unique, indexed),
  totalVisitors: Number,
  emotionBreakdown: Object,
  ageBreakdown: Object,
  genderBreakdown: Object,
  hourlyBreakdown: Array,
  peakHour: Object
}
```

## Real-time Updates

When visitor data arrives, the server broadcasts via Socket.io:

**Client subscribes**:
```javascript
const socket = io('http://localhost:5000');

socket.on('new-visitor', (data) => {
  console.log('New visitor:', data);
  // Update dashboard UI
});
```

## Testing with Python Vision Module

Make sure backend is running:
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd python
# Edit config.py to ensure API_URL = "http://localhost:5000/api/vision/log"
python main.py
```

The vision module will automatically send visitor data to the backend every time a face is detected!

## Database Initialization

MongoDB collections and indexes are created automatically when:
1. First document is inserted to VisitorLog
2. First document is inserted to DailyAnalytics
3. Admin user signs up

No manual migration needed!

## Monitoring

Watch logs in real-time:
```bash
npm run dev  # Shows all console logs including Socket.io connections
```

## File Structure

```
backend/
├── src/
│   ├── server.js                 # Main server with Socket.io setup
│   ├── config/
│   │   └── db.js                # MongoDB connection
│   ├── middleware/
│   │   └── auth.js              # JWT verification middleware
│   ├── models/
│   │   ├── AdminUser.js
│   │   ├── VisitorLog.js
│   │   └── DailyAnalytics.js
│   ├── routes/
│   │   ├── auth.js              # Authentication endpoints
│   │   ├── vision.js            # Vision data ingestion
│   │   └── analytics.js         # Analytics endpoints
│   └── utils/
│       ├── validation.js        # Data validation
│       └── aggregation.js       # Analytics aggregation
├── package.json
├── .env.example
└── .env                          # (create this file)
```

## Troubleshooting

### MongoDB Connection Error
```
Error: Could not connect to MongoDB
```
**Solution**: Check MONGODB_URI in .env file

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
**Solution**: Change PORT in .env or stop other process on port 5000

### JWT Token Invalid
```
Error: Invalid token
```
**Solution**: Make sure JWT_SECRET in .env is consistent

### CORS Error from Frontend
```
Access-Control-Allow-Origin error
```
**Solution**: Set FRONTEND_URL in .env to your frontend origin (e.g., http://localhost:5173)

## Documentation

- See [PHASE3_COMPLETE.md](../PHASE3_COMPLETE.md) for detailed implementation info
- See [PHASE3_SETUP.md](../PHASE3_SETUP.md) for API specification

## Next Steps

Phase 4 will implement the frontend dashboard that:
1. Authenticates with the backend
2. Displays real-time analytics
3. Shows charts and visualizations
4. Subscribes to Socket.io updates

All backend infrastructure is ready!

