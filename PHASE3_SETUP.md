# Phase 3: Backend REST API Implementation Guide

This document outlines what needs to be implemented in Phase 3.

## Overview

Phase 3 focuses on building the backend API to:
1. Receive visitor data from the Python vision module
2. Store and aggregate data in MongoDB
3. Serve analytics queries to the frontend dashboard

## API Endpoints to Implement

### 1. Authentication Routes

**POST /api/auth/signup**
- Register a new admin user
- Request: `{ email, password, name }`
- Response: `{ token, user }`
- Validations: Email format, password strength
- Store: Hash password with bcryptjs, save to AdminUser

**POST /api/auth/login**
- Authenticate admin user
- Request: `{ email, password }`
- Response: `{ token, user }`
- Validations: Check credentials against hashed password
- Generate: JWT token with user info

**GET /api/auth/me**
- Get current authenticated user
- Headers: `Authorization: Bearer <token>`
- Response: `{ user }`
- Requires: Valid JWT token (middleware)

**POST /api/auth/logout**
- Logout user (optional, mainly frontend-side)
- Headers: `Authorization: Bearer <token>`
- Response: `{ message }`

### 2. Vision Data Ingestion

**POST /api/vision/log**
- Receive visitor data from Python module
- Request Body:
  ```json
  {
    "trackingId": "1",
    "timestamp": "2024-05-12T10:30:45.123456",
    "emotion": "happy",
    "estimatedAge": "25-35",
    "gender": "male",
    "confidence": 0.92,
    "faceDetected": true,
    "metadata": {
      "source": "python_vision_module",
      "version": "1.0"
    }
  }
  ```
- Response: `{ message: "Data saved", id }`
- Storage: Save to VisitorLog collection
- Processing: Trigger DailyAnalytics update (see below)

**GET /api/vision/logs**
- Retrieve visitor logs with filters
- Query Parameters:
  - `startDate`: ISO date string
  - `endDate`: ISO date string
  - `emotion`: Filter by emotion
  - `gender`: Filter by gender
  - `limit`: Number of records (default 100)
  - `skip`: Pagination offset (default 0)
- Response: `{ logs: [...], total, skip, limit }`

### 3. Analytics Routes

**GET /api/analytics/today**
- Get today's metrics
- Response:
  ```json
  {
    "date": "2024-05-12",
    "totalVisitors": 145,
    "uniqueVisitors": 98,
    "emotionBreakdown": {
      "happy": 45,
      "neutral": 60,
      "angry": 5,
      "sad": 10,
      "surprised": 20,
      "disgusted": 3,
      "fearful": 2,
      "unknown": 0
    },
    "ageBreakdown": {
      "0-18": 12,
      "18-25": 28,
      "25-35": 45,
      "35-50": 38,
      "50+": 22,
      "unknown": 0
    },
    "genderBreakdown": {
      "male": 72,
      "female": 73,
      "unknown": 0
    },
    "peakHour": {
      "hour": 14,
      "count": 32
    }
  }
  ```
- Source: DailyAnalytics collection

**GET /api/analytics/peak-hours**
- Get hourly breakdown for today
- Response:
  ```json
  {
    "date": "2024-05-12",
    "hourly": [
      { "hour": 0, "count": 2 },
      { "hour": 1, "count": 1 },
      ...
      { "hour": 14, "count": 32 },
      ...
      { "hour": 23, "count": 5 }
    ],
    "peakHour": { "hour": 14, "count": 32 }
  }
  ```

**GET /api/analytics/date-range**
- Get analytics for date range
- Query Parameters:
  - `startDate`: ISO date string (required)
  - `endDate`: ISO date string (required)
- Response: `{ analytics: [...], totalDays }`
- Used for: Week/month views in dashboard

**GET /api/analytics/demographics**
- Get demographic breakdown
- Query Parameters:
  - `startDate`: ISO date string
  - `endDate`: ISO date string
- Response:
  ```json
  {
    "period": "2024-05-12 to 2024-05-13",
    "emotionBreakdown": {...},
    "ageBreakdown": {...},
    "genderBreakdown": {...},
    "topEmotions": ["happy", "neutral", "surprised"],
    "ageDistribution": {...}
  }
  ```

## Data Processing Pipeline

### When Vision Data Arrives (POST /api/vision/log)

1. **Validate** incoming data
   - Check required fields
   - Validate enums (emotion, age, gender)
   - Verify confidence is 0-1

2. **Store** in VisitorLog
   - Save raw record with timestamp
   - Index by timestamp and trackingId

3. **Aggregate** into DailyAnalytics
   - Check if DailyAnalytics exists for today
   - If not, create new entry
   - Increment relevant counters:
     - totalVisitors++
     - emotionBreakdown[emotion]++
     - ageBreakdown[age]++
     - genderBreakdown[gender]++
   - Update hourlyBreakdown[hour]
   - Recalculate peakHour

4. **Broadcast** to Connected Clients
   - Emit Socket.io event with updated analytics
   - Clients receive real-time updates

## Authentication Middleware

Implement JWT verification middleware:

```javascript
// Pseudocode
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

Apply to protected routes:
- ✅ POST /api/vision/log (optional but recommended)
- ✅ GET /api/analytics/* (all analytics routes)
- ❌ POST /api/auth/signup (public)
- ❌ POST /api/auth/login (public)

## Real-time Updates with Socket.io

Add Socket.io handlers to `/api/analytics` routes:

```javascript
// When new visitor data arrives
io.emit('new-visitor', {
  trackingId, emotion, age, gender, confidence
});

// When analytics update
io.emit('analytics-update', {
  totalVisitors, peakHour, emotionBreakdown, ...
});
```

Frontend subscribes:
```javascript
socket.on('analytics-update', (data) => {
  // Update dashboard in real-time
});
```

## Database Queries to Implement

### For DailyAnalytics Creation/Update

```javascript
// Create or update today's analytics
const today = new Date().toISOString().split('T')[0];

const dailyAnalytics = await DailyAnalytics.findOneAndUpdate(
  { date: new Date(today) },
  {
    $inc: {
      'emotionBreakdown.happy': 1,  // if emotion === 'happy'
      'ageBreakdown.25-35': 1,      // if age === '25-35'
      'genderBreakdown.male': 1,    // if gender === 'male'
      totalVisitors: 1
    },
    $set: { createdAt: new Date() }
  },
  { upsert: true, new: true }
);
```

### For Unique Visitors (Optional)

Track unique tracking IDs:
```javascript
const uniqueToday = await VisitorLog.distinct(
  'trackingId',
  { timestamp: { $gte: startOfDay, $lte: endOfDay } }
);
dailyAnalytics.uniqueVisitors = uniqueToday.length;
```

### For Peak Hour Calculation

```javascript
const hourlyData = await VisitorLog.aggregate([
  {
    $match: {
      timestamp: { $gte: startOfDay, $lte: endOfDay }
    }
  },
  {
    $group: {
      _id: { $hour: '$timestamp' },
      count: { $sum: 1 }
    }
  },
  {
    $sort: { count: -1 }
  },
  { $limit: 1 }
]);
```

## Testing Strategy

### Unit Tests
- [ ] Validation functions
- [ ] JWT token generation/verification
- [ ] Data aggregation logic

### Integration Tests
- [ ] POST /api/vision/log stores data correctly
- [ ] DailyAnalytics updates accurately
- [ ] GET /api/analytics/today returns correct data
- [ ] All authentication flows work

### End-to-End Tests
- [ ] Vision module → Backend → Frontend
- [ ] Real-time updates flow correctly
- [ ] Pagination works for large datasets

## Error Handling

Implement proper HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad request (validation error)
- `401` - Unauthorized (no/invalid token)
- `403` - Forbidden (not authorized)
- `404` - Not found
- `500` - Server error

Example:
```javascript
try {
  // Process request
} catch (error) {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: error.message });
  }
  res.status(500).json({ error: 'Internal server error' });
}
```

## Rate Limiting (Nice to Have)

Implement rate limiting to prevent abuse:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100 // 100 requests per windowMs
});

app.use('/api/', limiter);
```

## Logging (Best Practice)

Add logging for debugging:
```javascript
logger.info(`Vision data received: trackingId=${trackingId}`);
logger.error(`Failed to save visitor data: ${error.message}`);
```

## Implementation Checklist

### Phase 3.1: Authentication
- [ ] JWT token generation
- [ ] Password hashing with bcryptjs
- [ ] Auth middleware
- [ ] Login/signup endpoints
- [ ] Test auth flows

### Phase 3.2: Vision Data Ingestion
- [ ] POST /api/vision/log endpoint
- [ ] Data validation
- [ ] Save to VisitorLog
- [ ] Trigger DailyAnalytics update
- [ ] Test with Python module

### Phase 3.3: Analytics Aggregation
- [ ] DailyAnalytics update logic
- [ ] Hourly breakdown calculation
- [ ] Peak hour detection
- [ ] Unique visitor counting

### Phase 3.4: Analytics Endpoints
- [ ] GET /api/analytics/today
- [ ] GET /api/analytics/peak-hours
- [ ] GET /api/analytics/date-range
- [ ] GET /api/analytics/demographics

### Phase 3.5: Real-time Updates
- [ ] Socket.io event emission
- [ ] Frontend subscription
- [ ] Test real-time updates

### Phase 3.6: Testing & Documentation
- [ ] API documentation
- [ ] Test all endpoints
- [ ] Error scenario testing
- [ ] Load testing

## Timeline Estimate

- Phase 3.1 (Auth): 2-3 hours
- Phase 3.2 (Ingestion): 2-3 hours
- Phase 3.3 (Aggregation): 2-3 hours
- Phase 3.4 (Endpoints): 2-3 hours
- Phase 3.5 (Real-time): 1-2 hours
- Phase 3.6 (Testing): 2-3 hours

**Total**: ~12-17 hours

## Files to Modify/Create

Existing:
- `src/server.js` - Add Socket.io setup
- `src/routes/auth.js` - Implement auth routes
- `src/routes/vision.js` - Implement vision routes
- `src/routes/analytics.js` - Implement analytics routes

New:
- `src/middleware/auth.js` - JWT verification middleware
- `src/utils/aggregation.js` - DailyAnalytics update logic
- `src/utils/validation.js` - Data validation helpers

## Success Criteria

✅ Phase 3 complete when:
1. Vision module can send data to `/api/vision/log`
2. Data persists in MongoDB correctly
3. DailyAnalytics aggregates automatically
4. Frontend receives updated analytics via API
5. Real-time updates work with Socket.io
6. All endpoints tested and documented

