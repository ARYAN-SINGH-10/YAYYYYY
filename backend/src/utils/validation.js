/**
 * Validation utilities for incoming data
 */

const validateVisitorData = (data) => {
  const errors = [];

  // Required fields
  if (!data.trackingId) errors.push('trackingId is required');
  if (!data.timestamp) errors.push('timestamp is required');
  if (data.emotion === undefined) errors.push('emotion is required');
  if (data.estimatedAge === undefined) errors.push('estimatedAge is required');
  if (data.gender === undefined) errors.push('gender is required');

  // Validate enums
  const validEmotions = ['happy', 'neutral', 'angry', 'sad', 'surprised', 'disgusted', 'fearful', 'unknown'];
  if (data.emotion && !validEmotions.includes(data.emotion)) {
    errors.push(`Invalid emotion: ${data.emotion}`);
  }

  const validAges = ['unknown', '0-18', '18-25', '25-35', '35-50', '50+'];
  if (data.estimatedAge && !validAges.includes(data.estimatedAge)) {
    errors.push(`Invalid estimatedAge: ${data.estimatedAge}`);
  }

  const validGenders = ['unknown', 'male', 'female'];
  if (data.gender && !validGenders.includes(data.gender)) {
    errors.push(`Invalid gender: ${data.gender}`);
  }

  // Validate confidence
  if (data.confidence !== undefined) {
    if (typeof data.confidence !== 'number' || data.confidence < 0 || data.confidence > 1) {
      errors.push('confidence must be a number between 0 and 1');
    }
  }

  // Validate timestamp format
  if (data.timestamp) {
    try {
      new Date(data.timestamp);
    } catch (e) {
      errors.push('Invalid timestamp format');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateAuthData = (email, password) => {
  const errors = [];

  if (!email) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Invalid email format');
  }

  if (!password) {
    errors.push('Password is required');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  validateVisitorData,
  validateAuthData
};
