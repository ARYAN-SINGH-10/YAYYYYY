import cv2
import logging
from centroid_tracker import CentroidTracker
from face_detector import FaceDetector
from attribute_analyzer import AttributeAnalyzer
from config import MIN_DETECTION_CONFIDENCE, MAX_FRAMES_WITHOUT_DETECTION, MIN_TRACKING_DISTANCE

"""
Test script for the vision module without backend integration.
Useful for testing face detection and tracking locally.
Press 'q' to quit, 's' to save a frame.
"""

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def test_vision():
    """Test vision components without backend."""
    tracker = CentroidTracker(
        maxDisappeared=MAX_FRAMES_WITHOUT_DETECTION,
        maxDistance=MIN_TRACKING_DISTANCE
    )
    detector = FaceDetector(confidence_threshold=MIN_DETECTION_CONFIDENCE)
    analyzer = AttributeAnalyzer()
    
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        logger.error("Cannot open camera")
        return
    
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
    
    frame_count = 0
    
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        
        frame_count += 1
        
        # Detect faces
        bboxes, confidences = detector.detect(frame)
        
        # Update tracker
        objects = tracker.update(bboxes)
        
        # Draw frame
        frame_display = frame.copy()
        
        # Draw tracked objects
        for tracking_id, centroid in objects.items():
            cv2.circle(frame_display, tuple(map(int, centroid)), 4, (0, 255, 0), -1)
            cv2.putText(
                frame_display,
                f"ID {tracking_id}",
                (int(centroid[0]) - 10, int(centroid[1]) - 10),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                (0, 255, 0),
                2
            )
        
        # Draw detections with confidences
        frame_display = detector.draw_detections(
            frame_display, bboxes, confidences,
            thickness=2, color=(0, 0, 255)
        )
        
        # Draw stats
        stats_text = f"Frame: {frame_count} | Detected: {len(bboxes)} | Tracked: {len(objects)}"
        cv2.putText(
            frame_display, stats_text, (10, 30),
            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2
        )
        
        cv2.imshow('Vision Test - Press q to quit, s to save', frame_display)
        
        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            break
        elif key == ord('s'):
            filename = f'frame_{frame_count}.jpg'
            cv2.imwrite(filename, frame_display)
            logger.info(f"Saved {filename}")
    
    cap.release()
    cv2.destroyAllWindows()


if __name__ == '__main__':
    test_vision()
