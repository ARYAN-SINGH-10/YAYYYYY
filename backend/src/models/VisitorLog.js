const mongoose = require('mongoose');

const visitorLogSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    required: true,
    unique: false // Same person can be logged multiple times
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  estimatedAge: {
    type: String,
    enum: ['unknown', '0-18', '18-25', '25-35', '35-50', '50+'],
    default: 'unknown'
  },
  gender: {
    type: String,
    enum: ['unknown', 'male', 'female'],
    default: 'unknown'
  },
  emotion: {
    type: String,
    enum: ['unknown', 'happy', 'neutral', 'angry', 'sad', 'surprised', 'disgusted', 'fearful'],
    default: 'unknown'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0
  },
  faceDetected: {
    type: Boolean,
    default: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
});

// Index for faster queries
visitorLogSchema.index({ timestamp: -1 });
visitorLogSchema.index({ trackingId: 1, timestamp: -1 });

module.exports = mongoose.model('VisitorLog', visitorLogSchema);
