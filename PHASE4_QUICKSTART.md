# Phase 4 Quick Start

Get the entire system running end-to-end.

---

## Prerequisites

Ensure you have completed Phase 1, 2, and 3:
- Backend server setup ✅
- Python vision module ✅  
- MongoDB running ✅

---

## Quick Setup (4 Terminal Tabs)

### Terminal 1: MongoDB (if not running)
```bash
# Windows (if MongoDB is installed as service)
net start MongoDB
# Or manually run mongod
```

### Terminal 2: Backend Server
```bash
cd backend
npm install
npm run dev
```

Expected output: `Server running on http://localhost:5000`

### Terminal 3: Vision Module
```bash
cd python
pip install -r requirements.txt
python main.py
```

### Terminal 4: Frontend Development
```bash
cd frontend
npm install
npm run dev
```

Expected output: `Local: http://localhost:5173`

---

## Test the System

### 1. Open Frontend
Navigate to: `http://localhost:5173`

### 2. Create Admin Account
```bash
# Use the signup form in the frontend, or use curl:
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "Test@1234",
    "name": "Test Admin"
  }'
```

### 3. Login
Use the credentials from step 2 in the login form

### 4. View Dashboard
After login, you should see:
- Live visitor counter
- Today's analytics
- Emotion breakdown
- Demographics
- Peak hours

### 5. Send Test Data
From the python/vision terminal or curl:
```bash
curl -X POST http://localhost:5000/api/vision/log \
  -H "Content-Type: application/json" \
  -d '{
    "trackingId": "test1",
    "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%S.000Z")'",
    "emotion": "happy",
    "estimatedAge": "25-35",
    "gender": "male",
    "confidence": 0.95,
    "faceDetected": true,
    "metadata": {}
  }'
```

---

## What to Implement

### 1. Login Page (`src/pages/Login.jsx`)
- [ ] Email input field
- [ ] Password input field
- [ ] Login button
- [ ] Error message display
- [ ] Link to signup (if needed)
- [ ] Store JWT token on success

### 2. API Client (`src/utils/apiClient.js`)
- [ ] Axios instance with base URL
- [ ] Add token to request headers
- [ ] Handle 401 responses (redirect to login)
- [ ] Handle network errors

### 3. Dashboard Layout (`src/pages/Dashboard.jsx`)
- [ ] Header with user info
- [ ] Sidebar navigation
- [ ] Main content grid
- [ ] Responsive layout

### 4. Metric Cards (`src/components/`)
- [ ] Total Visitors card
- [ ] Emotion breakdown card  
- [ ] Peak hour display
- [ ] Demographics cards

### 5. Socket.io Integration (`src/hooks/useSocket.js`)
- [ ] Connect to backend on mount
- [ ] Listen for 'visitor' events
- [ ] Auto-reconnect logic
- [ ] Emit events if needed

### 6. Charts
- [ ] Emotion pie/bar chart
- [ ] Age demographic bar chart
- [ ] Gender demographic bar chart
- [ ] Hourly trend line chart

---

## Troubleshooting

### Frontend won't connect to backend
- Check backend is running on `:5000`
- Check CORS is enabled in backend
- Check firewall isn't blocking ports

### Socket.io connection fails
- Verify backend has socket.io server running
- Check for connection errors in browser console
- Ensure frontend has correct backend URL

### No visitor data showing
- Check Python vision module is running
- Check visitor data is being sent to backend
- Verify MongoDB is receiving data: `db.visitorlogs.find()`

### Login fails
- Check MongoDB is running
- Verify user was created with correct email/password
- Check backend logs for errors

---

## Next: Implementation Guide

Start with implementing the components in this order:
1. Fix/enhance API client
2. Build login page
3. Build dashboard layout
4. Add metric cards
5. Add charts
6. Integrate Socket.io for real-time updates

For detailed implementation, see [PHASE4_SETUP.md](PHASE4_SETUP.md)
