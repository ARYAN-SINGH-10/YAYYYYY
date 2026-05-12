import mediapipe as mp
import cv2
import numpy as np


class FaceDetector:
    """
    Face detection using MediaPipe.
    Fast and efficient face detection for real-time applications.
    """
    
    def __init__(self, confidence_threshold=0.5):
        """
        Initialize the face detector.
        
        Args:
            confidence_threshold: Minimum confidence for detections
        """
        self.mp_face_detection = mp.solutions.face_detection
        self.detector = self.mp_face_detection.FaceDetection(
            model_selection=1,  # 1 for full-range model (faces at different distances)
            min_detection_confidence=confidence_threshold
        )
        self.confidence_threshold = confidence_threshold
    
    def detect(self, frame):
        """
        Detect faces in the given frame.
        
        Args:
            frame: Input image (BGR or RGB)
        
        Returns:
            List of bounding boxes [x1, y1, x2, y2] in pixel coordinates
            List of confidences for each detection
        """
        height, width, _ = frame.shape
        
        # MediaPipe expects RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.detector.process(rgb_frame)
        
        bboxes = []
        confidences = []
        
        if results.detections:
            for detection in results.detections:
                bbox = detection.location_data.relative_bounding_box
                conf = detection.score[0]
                
                # Convert relative to absolute coordinates
                x1 = int(bbox.xmin * width)
                y1 = int(bbox.ymin * height)
                x2 = int((bbox.xmin + bbox.width) * width)
                y2 = int((bbox.ymin + bbox.height) * height)
                
                # Clamp to frame boundaries
                x1 = max(0, min(x1, width))
                y1 = max(0, min(y1, height))
                x2 = max(0, min(x2, width))
                y2 = max(0, min(y2, height))
                
                bboxes.append([x1, y1, x2, y2])
                confidences.append(conf)
        
        return bboxes, confidences
    
    def draw_detections(self, frame, bboxes, confidences=None, thickness=2, color=(0, 255, 0)):
        """
        Draw bounding boxes on the frame.
        
        Args:
            frame: Input image
            bboxes: List of bounding boxes
            confidences: Optional list of confidence scores
            thickness: Line thickness
            color: BGR color tuple
        
        Returns:
            Frame with drawn boxes
        """
        frame_copy = frame.copy()
        
        for i, bbox in enumerate(bboxes):
            x1, y1, x2, y2 = bbox
            cv2.rectangle(frame_copy, (x1, y1), (x2, y2), color, thickness)
            
            if confidences is not None:
                conf_text = f"{confidences[i]:.2f}"
                cv2.putText(
                    frame_copy, conf_text, (x1, y1 - 5),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2
                )
        
        return frame_copy
