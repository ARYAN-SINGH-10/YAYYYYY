from deepface import DeepFace
import cv2
import logging

logger = logging.getLogger(__name__)


class AttributeAnalyzer:
    """
    Analyze face attributes using DeepFace.
    Extracts emotion, age, gender, and race from detected faces.
    """
    
    def __init__(self, models=['emotion', 'age', 'gender']):
        """
        Initialize the attribute analyzer.
        
        Args:
            models: List of DeepFace models to use
        """
        self.models = models
        self.emotion_mapping = {
            'angry': 'angry',
            'disgust': 'disgusted',
            'fear': 'fearful',
            'happy': 'happy',
            'neutral': 'neutral',
            'sad': 'sad',
            'surprise': 'surprised'
        }
    
    def analyze(self, frame, bbox, confidence_threshold=0.5):
        """
        Analyze face attributes in the given bounding box.
        
        Args:
            frame: Input image (BGR)
            bbox: Bounding box [x1, y1, x2, y2]
            confidence_threshold: Minimum confidence threshold
        
        Returns:
            Dictionary with emotion, age, gender, and confidence
        """
        try:
            x1, y1, x2, y2 = bbox
            face_crop = frame[y1:y2, x1:x2]
            
            if face_crop.size == 0:
                return self._get_default_result()
            
            # Analyze with DeepFace
            analysis = DeepFace.analyze(
                face_crop,
                actions=self.models,
                enforce_detection=False,
                silent=True
            )
            
            if not analysis:
                return self._get_default_result()
            
            result = analysis[0] if isinstance(analysis, list) else analysis
            
            # Extract emotion
            emotion_scores = result.get('emotion', {})
            emotion = max(emotion_scores, key=emotion_scores.get) if emotion_scores else 'unknown'
            emotion = self.emotion_mapping.get(emotion, 'unknown')
            emotion_confidence = emotion_scores.get(emotion, 0) / 100
            
            # Extract age (DeepFace returns a single age prediction)
            age = int(result.get('age', 0))
            age_group = self._get_age_group(age)
            
            # Extract gender
            gender_scores = result.get('gender', {})
            gender = max(gender_scores, key=gender_scores.get) if gender_scores else 'unknown'
            gender_confidence = gender_scores.get(gender, 0) / 100
            
            # Average confidence
            avg_confidence = (emotion_confidence + gender_confidence) / 2
            
            return {
                'emotion': emotion,
                'emotion_confidence': float(emotion_confidence),
                'age': age,
                'age_group': age_group,
                'gender': gender.lower() if gender != 'unknown' else 'unknown',
                'gender_confidence': float(gender_confidence),
                'confidence': float(avg_confidence)
            }
        
        except Exception as e:
            logger.warning(f"Error analyzing face: {str(e)}")
            return self._get_default_result()
    
    def _get_default_result(self):
        """Return default result when analysis fails."""
        return {
            'emotion': 'unknown',
            'emotion_confidence': 0,
            'age': 0,
            'age_group': 'unknown',
            'gender': 'unknown',
            'gender_confidence': 0,
            'confidence': 0
        }
    
    def _get_age_group(self, age):
        """Convert age to age group."""
        if age < 18:
            return '0-18'
        elif age < 25:
            return '18-25'
        elif age < 35:
            return '25-35'
        elif age < 50:
            return '35-50'
        else:
            return '50+'
