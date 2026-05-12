# Phase 2 Setup Guide

This guide will help you get the AI Vision Module running.

## Prerequisites

- Python 3.8+
- Webcam or video file
- Backend server running (from Phase 1)

## Installation Steps

### 1. Install Python Dependencies

```bash
cd python
pip install -r requirements.txt
```

This installs:
- **opencv-python**: Video processing
- **mediapipe**: Face detection
- **deepface**: Emotion/attribute analysis
- **requests**: HTTP communication
- **scipy**: Spatial distance calculations (for tracking)

### 2. Configure the Module

Edit `python/config.py` to customize settings:

```python
API_URL = "http://localhost:5000/api/vision/log"  # Backend endpoint
CAMERA_SOURCE = 0  # 0 for default webcam, or path to video file
FRAME_RATE = 30
MIN_DETECTION_CONFIDENCE = 0.5
MAX_FRAMES_WITHOUT_DETECTION = 30
MIN_TRACKING_DISTANCE = 100
```

### 3. Start the Backend (if not running)

```bash
cd backend
npm run dev
```

The backend should be accessible at `http://localhost:5000`.

### 4. Start the Vision Module

In a new terminal:

```bash
cd python
python main.py
```

You should see:
- A window showing the camera feed
- Detection boxes around faces (red)
- Centroids with tracking IDs (green)
- Statistics on frame rate and detections

### 5. Test Without Backend (Optional)

To test the vision module without backend integration:

```bash
cd python
python test_vision.py
```

This runs only the detection and tracking components.

## Monitoring

The vision module logs important events:

- **INFO**: Detection and tracking statistics
- **WARNING**: Connection issues or failed detections
- **ERROR**: Critical failures

Check the console output for real-time statistics every 30 frames.

## Expected Output Format

The vision module sends this JSON to the backend:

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

## Troubleshooting

### Error: "Cannot open camera"
- Check if another application is using the camera
- Verify camera index (usually 0 for built-in webcam)

### Error: "Connection refused"
- Ensure backend is running on `localhost:5000`
- Check firewall settings

### Poor detection accuracy
- Improve lighting conditions
- Adjust `MIN_DETECTION_CONFIDENCE` in config.py
- Reduce `MIN_TRACKING_DISTANCE` for tighter tracking

### High CPU usage
- Reduce `FRAME_RATE` in config.py
- Lower camera resolution
- Close other applications

## Next Steps (Phase 3)

The backend needs to implement:
1. Authentication routes (`POST /api/auth/login`, etc.)
2. Vision data ingestion (`POST /api/vision/log`)
3. Analytics endpoints (`GET /api/analytics/today`, etc.)

See [Phase 3 Setup Guide](../PHASE3_SETUP.md) for backend implementation.

