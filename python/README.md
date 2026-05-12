# Retail Customer Analytics - AI Vision Module

Computer vision module for detecting and analyzing customers in retail environments.

## Installation

```bash
pip install -r requirements.txt
```

## Usage

Make sure your backend is running first:
```bash
cd backend
npm run dev
```

Then start the vision module:
```bash
python main.py
```

Press 'q' to quit the application.

## Features

- **Real-time Webcam/Video Capture**: Process video from webcam or file
- **Face Detection**: Using MediaPipe for fast and accurate detection
- **Face Tracking**: Centroid-based tracker assigns unique IDs to each person
- **Emotion Detection**: Analyzes emotional state (happy, neutral, angry, sad, surprised, disgusted, fearful)
- **Demographic Analysis**: Estimates age group and gender
- **Real-time Data Transmission**: Sends analyzed data to backend API via HTTP
- **Live Visualization**: Displays detection boxes, tracking IDs, and statistics

## Architecture

### Components

1. **CentroidTracker** (`centroid_tracker.py`)
   - Tracks faces across frames using centroid-based association
   - Maintains unique ID for each person
   - Handles face appearance/disappearance logic

2. **FaceDetector** (`face_detector.py`)
   - MediaPipe-based face detection
   - Fast inference suitable for real-time applications
   - Handles coordinate conversion and visualization

3. **AttributeAnalyzer** (`attribute_analyzer.py`)
   - DeepFace integration for emotion, age, gender analysis
   - Maps emotions to standardized categories
   - Computes confidence scores

4. **BackendClient** (`backend_client.py`)
   - HTTP client for backend communication
   - Formats and sends visitor data
   - Handles connection errors gracefully

5. **VisionPipeline** (`main.py`)
   - Orchestrates all components
   - Main processing loop
   - Statistics tracking and visualization

## Configuration

Edit `config.py` to customize:
- `API_URL`: Backend API endpoint
- `CAMERA_SOURCE`: Webcam index or video file path
- `FRAME_RATE`: Target frame rate
- `MIN_DETECTION_CONFIDENCE`: Detection threshold
- `MAX_FRAMES_WITHOUT_DETECTION`: Face tracking persistence
- `MIN_TRACKING_DISTANCE`: Max distance between centroids for matching

## Performance

- **Face Detection**: ~30 FPS on CPU (may vary by hardware)
- **Accuracy**: High accuracy in well-lit environments
- **Limitations**: 
  - Sensitive to lighting conditions
  - May struggle with extreme angles
  - Occlusions (glasses, masks) can affect accuracy

## Output

Sends JSON data to backend:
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

### Camera not opening
- Check if another application is using the camera
- Try changing `CAMERA_SOURCE` in config.py

### Low detection accuracy
- Improve lighting conditions
- Increase `MIN_DETECTION_CONFIDENCE` threshold (higher = fewer false positives)

### Backend connection errors
- Ensure backend is running on `localhost:5000`
- Check firewall settings
- Verify `API_URL` in config.py

### High CPU usage
- Reduce frame rate in config.py
- Lower camera resolution
- Check if multiple processes are running



