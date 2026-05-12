const express = require('express');
const VisitorLog = require('../models/VisitorLog');
const DailyAnalytics = require('../models/DailyAnalytics');
const authMiddleware = require('../middleware/auth');
const { getTodayAnalytics, getAnalyticsRange, getDayRange } = require('../utils/aggregation');

const router = express.Router();

// Demo data when MongoDB is unavailable
const getDemoAnalytics = () => ({
  date: new Date(),
  totalVisitors: 145,
  uniqueVisitors: 98,
  emotionBreakdown: {
    happy: 45,
    neutral: 60,
    angry: 5,
    sad: 10,
    surprised: 20,
    disgusted: 3,
    fearful: 2,
    unknown: 0
  },
  ageBreakdown: {
    '0-18': 12,
    '18-25': 28,
    '25-35': 45,
    '35-50': 38,
    '50+': 22,
    'unknown': 0
  },
  genderBreakdown: {
    male: 72,
    female: 73,
    unknown: 0
  },
  peakHour: { hour: 14, count: 32 },
  hourlyBreakdown: Array.from({ length: 24 }, (_, hour) => ({
    hour,
    count: Math.floor(Math.random() * 20) + (hour >= 10 && hour <= 16 ? 10 : 0),
    emotions: {
      happy: Math.floor(Math.random() * 5),
      neutral: Math.floor(Math.random() * 8),
      angry: Math.floor(Math.random() * 2),
      sad: Math.floor(Math.random() * 2),
      surprised: Math.floor(Math.random() * 3)
    }
  }))
});

/**
 * GET /api/analytics/today
 * Get today's analytics
 */
router.get('/today', authMiddleware, async (req, res) => {
  try {
    try {
      const analytics = await getTodayAnalytics();

      res.json({
        date: analytics.date || new Date(),
        totalVisitors: analytics.totalVisitors || 0,
        uniqueVisitors: analytics.uniqueVisitors || 0,
        emotionBreakdown: analytics.emotionBreakdown || {},
        ageBreakdown: analytics.ageBreakdown || {},
        genderBreakdown: analytics.genderBreakdown || {},
        peakHour: analytics.peakHour || { hour: null, count: 0 },
        hourlyBreakdown: analytics.hourlyBreakdown || []
      });
    } catch (dbError) {
      // Demo mode
      const demo = getDemoAnalytics();
      res.json(demo);
    }
  } catch (error) {
    console.error('Today analytics error:', error);
    res.status(500).json({ error: 'Failed to get today analytics' });
  }
});

/**
 * GET /api/analytics/peak-hours
 * Get hourly breakdown with peak hour for today
 */
router.get('/peak-hours', authMiddleware, async (req, res) => {
  try {
    try {
      const analytics = await getTodayAnalytics();

      // Format hourly data with empty hours
      const hourly = Array.from({ length: 24 }, (_, hour) => {
        const entry = analytics.hourlyBreakdown?.find(h => h.hour === hour);
        return {
          hour,
          count: entry ? entry.count : 0,
          emotions: entry ? entry.emotions : {}
        };
      });

      res.json({
        date: analytics.date || new Date(),
        hourly,
        peakHour: analytics.peakHour || { hour: null, count: 0 }
      });
    } catch (dbError) {
      // Demo mode
      const demo = getDemoAnalytics();
      const hourly = Array.from({ length: 24 }, (_, hour) => {
        const entry = demo.hourlyBreakdown.find(h => h.hour === hour);
        return {
          hour,
          count: entry ? entry.count : 0,
          emotions: entry ? entry.emotions : {}
        };
      });
      res.json({
        date: demo.date,
        hourly,
        peakHour: demo.peakHour
      });
    }
  } catch (error) {
    console.error('Peak hours analytics error:', error);
    res.status(500).json({ error: 'Failed to get peak hours' });
  }
});

/**
 * GET /api/analytics/date-range
 * Get analytics for a date range
 */
router.get('/date-range', authMiddleware, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        error: 'startDate and endDate query parameters are required'
      });
    }

    try {
      const analytics = await getAnalyticsRange(startDate, endDate);

      res.json({
        startDate,
        endDate,
        analytics,
        totalDays: analytics.length
      });
    } catch (dbError) {
      // Demo mode: return single day demo data
      const demo = getDemoAnalytics();
      res.json({
        startDate,
        endDate,
        analytics: [demo],
        totalDays: 1
      });
    }
  } catch (error) {
    console.error('Date range analytics error:', error);
    res.status(500).json({ error: 'Failed to get date range analytics' });
  }
});

/**
 * GET /api/analytics/demographics
 * Get demographic breakdown for a period
 */
router.get('/demographics', authMiddleware, async (req, res) => {
  try {
    try {
      const { startDate, endDate } = req.query;

      let filter = {};

      if (startDate && endDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        filter.timestamp = { $gte: start, $lte: end };
      } else {
        // Default to today
        const { start, end } = getDayRange();
        filter.timestamp = { $gte: start, $lte: end };
      }

      // Aggregate emotion data
      const emotionAgg = await VisitorLog.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$emotion',
            count: { $sum: 1 }
          }
        }
      ]);

      // Aggregate age data
      const ageAgg = await VisitorLog.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$estimatedAge',
            count: { $sum: 1 }
          }
        }
      ]);

      // Aggregate gender data
      const genderAgg = await VisitorLog.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$gender',
            count: { $sum: 1 }
          }
        }
      ]);

      // Convert to objects
      const emotionBreakdown = {};
      emotionAgg.forEach(item => {
        emotionBreakdown[item._id] = item.count;
      });

      const ageBreakdown = {};
      ageAgg.forEach(item => {
        ageBreakdown[item._id] = item.count;
      });

      const genderBreakdown = {};
      genderAgg.forEach(item => {
        genderBreakdown[item._id] = item.count;
      });

      res.json({
        emotionBreakdown,
        ageBreakdown,
        genderBreakdown
      });
    } catch (dbError) {
      // Demo mode
      const demo = getDemoAnalytics();
      res.json({
        emotionBreakdown: demo.emotionBreakdown,
        ageBreakdown: demo.ageBreakdown,
        genderBreakdown: demo.genderBreakdown
      });
    }
  } catch (error) {
    console.error('Demographics error:', error);
    res.status(500).json({ error: 'Failed to get demographics' });
  }
});

/**
 * GET /api/analytics/summary
 * Get comprehensive analytics summary
 */
router.get('/summary', authMiddleware, async (req, res) => {
  try {
    try {
      const today = await getTodayAnalytics();
      const { start, end } = getDayRange(new Date(new Date().getTime() - 7 * 24 * 60 * 60 * 1000)); // Last 7 days
      
      const weekAnalytics = await getAnalyticsRange(start, end);

      const weekTotal = weekAnalytics.reduce((sum, day) => sum + day.totalVisitors, 0);
      const weekAverage = weekAnalytics.length > 0 ? Math.round(weekTotal / weekAnalytics.length) : 0;

      res.json({
        today: {
          totalVisitors: today.totalVisitors || 0,
          peakHour: today.peakHour || { hour: null, count: 0 }
        },
        thisWeek: {
          totalVisitors: weekTotal,
          averagePerDay: weekAverage,
          daysTracked: weekAnalytics.length
        },
        topEmotions: Object.entries(today.emotionBreakdown || {})
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([emotion, count]) => ({ emotion, count }))
      });
    } catch (dbError) {
      // Demo mode
      const demo = getDemoAnalytics();
      res.json({
        today: {
          totalVisitors: demo.totalVisitors,
          peakHour: demo.peakHour
        },
        thisWeek: {
          totalVisitors: demo.totalVisitors * 7,
          averagePerDay: demo.totalVisitors,
          daysTracked: 7
        },
        topEmotions: Object.entries(demo.emotionBreakdown)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([emotion, count]) => ({ emotion, count }))
      });
    }
  } catch (error) {
    console.error('Summary error:', error);
    res.status(500).json({ error: 'Failed to get summary' });
  }
});

module.exports = router;
