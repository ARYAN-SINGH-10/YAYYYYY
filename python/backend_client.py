import requests
import json
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


class BackendClient:
    """
    Client for communicating with the backend API.
    Sends visitor data to the analytics backend.
    """
    
    def __init__(self, api_url, timeout=5):
        """
        Initialize the backend client.
        
        Args:
            api_url: Backend API endpoint (e.g., http://localhost:5000/api/vision/log)
            timeout: Request timeout in seconds
        """
        self.api_url = api_url
        self.timeout = timeout
        self.session = requests.Session()
    
    def send_visitor_data(self, visitor_data):
        """
        Send visitor data to the backend.
        
        Args:
            visitor_data: Dictionary with visitor information
        
        Returns:
            True if successful, False otherwise
        """
        try:
            headers = {
                'Content-Type': 'application/json',
            }
            
            response = self.session.post(
                self.api_url,
                json=visitor_data,
                headers=headers,
                timeout=self.timeout
            )
            
            if response.status_code == 200 or response.status_code == 201:
                logger.debug(f"Successfully sent visitor data: {visitor_data}")
                return True
            else:
                logger.warning(
                    f"Backend returned status {response.status_code}: {response.text}"
                )
                return False
        
        except requests.exceptions.Timeout:
            logger.error("Request timeout while sending visitor data")
            return False
        except requests.exceptions.ConnectionError:
            logger.error(f"Connection error: Could not reach {self.api_url}")
            return False
        except Exception as e:
            logger.error(f"Error sending visitor data: {str(e)}")
            return False
    
    def batch_send_visitor_data(self, visitor_list):
        """
        Send multiple visitor records.
        
        Args:
            visitor_list: List of visitor data dictionaries
        
        Returns:
            Number of successfully sent records
        """
        success_count = 0
        for visitor_data in visitor_list:
            if self.send_visitor_data(visitor_data):
                success_count += 1
        
        return success_count
    
    def format_visitor_data(self, tracking_id, emotion, age_group, gender, confidence):
        """
        Format visitor data for the API.
        
        Args:
            tracking_id: Unique tracking ID for the visitor
            emotion: Detected emotion
            age_group: Age group (e.g., '25-35')
            gender: Gender (male/female/unknown)
            confidence: Detection confidence
        
        Returns:
            Formatted dictionary ready for API
        """
        return {
            'trackingId': str(tracking_id),
            'timestamp': datetime.now().isoformat(),
            'emotion': emotion,
            'estimatedAge': age_group,
            'gender': gender,
            'confidence': float(confidence),
            'faceDetected': True,
            'metadata': {
                'source': 'python_vision_module',
                'version': '1.0'
            }
        }
