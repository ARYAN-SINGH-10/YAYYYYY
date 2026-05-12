# Vision Module Configuration
# Update these values with your backend API details

API_URL = "http://localhost:5000/api/vision/log"
CAMERA_SOURCE = 0  # 0 for default webcam, or video file path
FRAME_RATE = 30
MIN_DETECTION_CONFIDENCE = 0.5

# Model configurations
USE_MEDIAPIPE = True
USE_DEEPFACE = True

# Tracking settings
MAX_FRAMES_WITHOUT_DETECTION = 30  # Frames before discarding a track
MIN_TRACKING_DISTANCE = 100  # Pixels (max distance between centroids)

