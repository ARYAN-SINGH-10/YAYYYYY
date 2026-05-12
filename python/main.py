import cv2
import logging
import time
from collections import defaultdict
from config import (
    API_URL, CAMERA_SOURCE, FRAME_RATE, 
    MIN_DETECTION_CONFIDENCE, MAX_FRAMES_WITHOUT_DETECTION, MIN_TRACKING_DISTANCE
)
from centroid_tracker import CentroidTracker
from face_detector import FaceDetector
from attribute_analyzer import AttributeAnalyzer
from backend_client import BackendClient

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class VisionPipeline:
    """
    Main vision processing pipeline.
    Handles face detection, tracking, analysis, and data transmission.
    """
    
    def __init__(self):
        """Initialize the vision pipeline."""
        logger.info("Initializing Vision Pipeline...")
        
        # Initialize components
        self.tracker = CentroidTracker(
            maxDisappeared=MAX_FRAMES_WITHOUT_DETECTION,
            maxDistance=MIN_TRACKING_DISTANCE
        )
        self.detector = FaceDetector(confidence_threshold=MIN_DETECTION_CONFIDENCE)
        self.analyzer = AttributeAnalyzer()
        self.backend_client = BackendClient(API_URL)
        
        # Open camera
        self.cap = cv2.VideoCapture(CAMERA_SOURCE)
        if not self.cap.isOpened():
            raise RuntimeError(f"Failed to open camera/video: {CAMERA_SOURCE}")
        
        # Set camera properties
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        self.cap.set(cv2.CAP_PROP_FPS, FRAME_RATE)
        
        # Statistics
        self.stats = {
            'frames_processed': 0,
            'faces_detected': 0,
            'faces_tracked': 0,
            'data_sent': 0,
            'errors': 0
        }
        
        # Track which faces have been sent to backend in this frame
        self.sent_in_frame = set()
        
        logger.info("Vision Pipeline initialized successfully")
    
    def run(self):
        """Main loop for processing video frames."""
        logger.info("Starting vision pipeline...")
        
        try:
            while True:
                ret, frame = self.cap.read()
                
                if not ret:
                    logger.warning("Failed to read frame from camera")
                    break
                
                self.stats['frames_processed'] += 1
                self.sent_in_frame.clear()
                
                # Detect faces
                bboxes, confidences = self.detector.detect(frame)
                self.stats['faces_detected'] += len(bboxes)
                
                # Update tracker
                objects = self.tracker.update(bboxes)
                self.stats['faces_tracked'] = len(objects)
                
                # Analyze and send data
                for tracking_id, centroid in objects.items():
                    # Find corresponding bbox
                    bbox = None
                    bbox_confidence = 0
                    
                    for i, b in enumerate(bboxes):
                        # Check if this bbox matches this tracked object
                        cX = (b[0] + b[2]) // 2
                        cY = (b[1] + b[3]) // 2
                        dist_sq = (cX - centroid[0])**2 + (cY - centroid[1])**2
                        
                        if dist_sq < 5000:  # Close enough
                            bbox = b
                            bbox_confidence = confidences[i]
                            break
                    
                    if bbox is not None and tracking_id not in self.sent_in_frame:
                        # Analyze face attributes
                        attributes = self.analyzer.analyze(frame, bbox)
                        
                        # Format and send data
                        visitor_data = self.backend_client.format_visitor_data(
                            tracking_id,
                            attributes['emotion'],
                            attributes['age_group'],
                            attributes['gender'],
                            attributes['confidence']
                        )
                        
                        success = self.backend_client.send_visitor_data(visitor_data)
                        if success:
                            self.stats['data_sent'] += 1
                            self.sent_in_frame.add(tracking_id)
                            logger.info(
                                f"Sent data - ID: {tracking_id}, "
                                f"Emotion: {attributes['emotion']}, "
                                f"Age: {attributes['age_group']}, "
                                f"Gender: {attributes['gender']}"
                            )
                
                # Draw on frame for visualization
                frame_display = self.draw_frame(frame, bboxes, objects, confidences)
                
                # Display
                cv2.imshow('Retail Analytics - Vision Module', frame_display)
                
                # Print stats periodically
                if self.stats['frames_processed'] % 30 == 0:
                    self._print_stats()
                
                # Handle keyboard input
                key = cv2.waitKey(1) & 0xFF
                if key == ord('q'):
                    logger.info("Quit command received")
                    break
        
        except Exception as e:
            logger.error(f"Error in main loop: {str(e)}", exc_info=True)
            self.stats['errors'] += 1
        
        finally:
            self.cleanup()
    
    def draw_frame(self, frame, bboxes, tracked_objects, confidences):
        """
        Draw detections and tracking info on frame.
        
        Args:
            frame: Input frame
            bboxes: Detection bounding boxes
            tracked_objects: Tracked objects from tracker
            confidences: Detection confidences
        
        Returns:
            Frame with drawings
        """
        frame_display = frame.copy()
        
        # Color mapping for different tracked objects
        colors = {}
        
        # Draw tracked objects
        for tracking_id, centroid in tracked_objects.items():
            if tracking_id not in colors:
                colors[tracking_id] = (0, 255, 0) if tracking_id % 2 == 0 else (255, 0, 0)
            
            color = colors[tracking_id]
            
            # Draw centroid
            cv2.circle(frame_display, tuple(map(int, centroid)), 4, color, -1)
            
            # Draw ID
            cv2.putText(
                frame_display,
                f"ID {tracking_id}",
                (int(centroid[0]) - 10, int(centroid[1]) - 10),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                color,
                2
            )
        
        # Draw detection boxes
        frame_display = self.detector.draw_detections(
            frame_display, bboxes, confidences,
            thickness=2, color=(0, 0, 255)
        )
        
        # Draw stats
        stats_text = f"Frames: {self.stats['frames_processed']} | Detected: {self.stats['faces_detected']} | Tracked: {self.stats['faces_tracked']}"
        cv2.putText(
            frame_display, stats_text, (10, 30),
            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2
        )
        
        return frame_display
    
    def _print_stats(self):
        """Print processing statistics."""
        logger.info(
            f"Stats - Frames: {self.stats['frames_processed']}, "
            f"Detected: {self.stats['faces_detected']}, "
            f"Tracked: {self.stats['faces_tracked']}, "
            f"Sent: {self.stats['data_sent']}, "
            f"Errors: {self.stats['errors']}"
        )
    
    def cleanup(self):
        """Cleanup resources."""
        logger.info("Cleaning up resources...")
        self.cap.release()
        cv2.destroyAllWindows()
        logger.info(f"Final stats: {self.stats}")
        logger.info("Vision pipeline stopped")


def main():
    """Entry point."""
    try:
        pipeline = VisionPipeline()
        pipeline.run()
    except Exception as e:
        logger.error(f"Fatal error: {str(e)}", exc_info=True)
        return 1
    
    return 0


if __name__ == '__main__':
    exit(main())
