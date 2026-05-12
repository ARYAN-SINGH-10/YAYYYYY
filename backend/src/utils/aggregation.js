const DailyAnalytics = require('../models/DailyAnalytics');

/**
 * Get start and end of day for a given date
 */
const getDayRange = (date = new Date()) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  
  return { start, end };
};

/**
 * Update daily analytics with new visitor data
 */
const updateDailyAnalytics = async (visitorData) => {
  try {
    const { start, end } = getDayRange(new Date(visitorData.timestamp));
    const dateKey = new Date(visitorData.timestamp);
    dateKey.setHours(0, 0, 0, 0);

    // Build update object
    const updateData = {
      $inc: {
        'totalVisitors': 1,
        [`emotionBreakdown.${visitorData.emotion}`]: 1,
        [`ageBreakdown.${visitorData.estimatedAge}`]: 1,
        [`genderBreakdown.${visitorData.gender}`]: 1
      },
      $set: {
        date: dateKey,
        updatedAt: new Date()
      }
    };

    // Get hour from timestamp
    const hour = new Date(visitorData.timestamp).getHours();

    // Find or create daily analytics
    let dailyAnalytics = await DailyAnalytics.findOneAndUpdate(
      { date: { $gte: start, $lte: end } },
      updateData,
      { upsert: true, new: true }
    );

    // Update hourly breakdown
    const hourlyIndex = dailyAnalytics.hourlyBreakdown.findIndex(
      entry => entry.hour === hour
    );

    if (hourlyIndex >= 0) {
      dailyAnalytics.hourlyBreakdown[hourlyIndex].count += 1;
    } else {
      dailyAnalytics.hourlyBreakdown.push({
        hour: hour,
        count: 1,
        emotions: { [visitorData.emotion]: 1 }
      });
    }

    // Update hourly emotion breakdown
    if (dailyAnalytics.hourlyBreakdown[hourlyIndex]) {
      if (!dailyAnalytics.hourlyBreakdown[hourlyIndex].emotions) {
        dailyAnalytics.hourlyBreakdown[hourlyIndex].emotions = {};
      }
      dailyAnalytics.hourlyBreakdown[hourlyIndex].emotions[visitorData.emotion] =
        (dailyAnalytics.hourlyBreakdown[hourlyIndex].emotions[visitorData.emotion] || 0) + 1;
    }

    // Update peak hour
    const peakEntry = dailyAnalytics.hourlyBreakdown.reduce((max, entry) =>
      entry.count > max.count ? entry : max
    );
    dailyAnalytics.peakHour = {
      hour: peakEntry.hour,
      count: peakEntry.count
    };

    await dailyAnalytics.save();
    return dailyAnalytics;
  } catch (error) {
    console.error('Error updating daily analytics:', error);
    throw error;
  }
};

/**
 * Get today's analytics
 */
const getTodayAnalytics = async () => {
  try {
    const { start, end } = getDayRange();
    
    const analytics = await DailyAnalytics.findOne({
      date: { $gte: start, $lte: end }
    });

    if (!analytics) {
      // Return empty analytics structure
      return {
        date: new Date(),
        totalVisitors: 0,
        uniqueVisitors: 0,
        emotionBreakdown: {
          happy: 0,
          neutral: 0,
          angry: 0,
          sad: 0,
          surprised: 0,
          disgusted: 0,
          fearful: 0,
          unknown: 0
        },
        ageBreakdown: {
          '0-18': 0,
          '18-25': 0,
          '25-35': 0,
          '35-50': 0,
          '50+': 0,
          unknown: 0
        },
        genderBreakdown: {
          male: 0,
          female: 0,
          unknown: 0
        },
        hourlyBreakdown: [],
        peakHour: { hour: null, count: 0 }
      };
    }

    return analytics;
  } catch (error) {
    console.error('Error getting today analytics:', error);
    throw error;
  }
};

/**
 * Get analytics for a date range
 */
const getAnalyticsRange = async (startDate, endDate) => {
  try {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const analytics = await DailyAnalytics.find({
      date: { $gte: start, $lte: end }
    }).sort({ date: 1 });

    return analytics;
  } catch (error) {
    console.error('Error getting analytics range:', error);
    throw error;
  }
};

module.exports = {
  getDayRange,
  updateDailyAnalytics,
  getTodayAnalytics,
  getAnalyticsRange
};
