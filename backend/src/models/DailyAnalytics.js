const mongoose = require('mongoose');

const dailyAnalyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true,
    index: true
  },
  totalVisitors: {
    type: Number,
    default: 0
  },
  uniqueVisitors: {
    type: Number,
    default: 0
  },
  emotionBreakdown: {
    happy: { type: Number, default: 0 },
    neutral: { type: Number, default: 0 },
    angry: { type: Number, default: 0 },
    sad: { type: Number, default: 0 },
    surprised: { type: Number, default: 0 },
    disgusted: { type: Number, default: 0 },
    fearful: { type: Number, default: 0 },
    unknown: { type: Number, default: 0 }
  },
  ageBreakdown: {
    '0-18': { type: Number, default: 0 },
    '18-25': { type: Number, default: 0 },
    '25-35': { type: Number, default: 0 },
    '35-50': { type: Number, default: 0 },
    '50+': { type: Number, default: 0 },
    unknown: { type: Number, default: 0 }
  },
  genderBreakdown: {
    male: { type: Number, default: 0 },
    female: { type: Number, default: 0 },
    unknown: { type: Number, default: 0 }
  },
  hourlyBreakdown: [
    {
      hour: Number,
      count: Number,
      emotions: mongoose.Schema.Types.Mixed
    }
  ],
  peakHour: {
    hour: Number,
    count: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DailyAnalytics', dailyAnalyticsSchema);
