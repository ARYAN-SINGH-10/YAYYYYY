const express = require('express');
const VisitorLog = require('../models/VisitorLog');
const authMiddleware = require('../middleware/auth');
const { validateVisitorData } = require('../utils/validation');
const { updateDailyAnalytics } = require('../utils/aggregation');

const router = express.Router();

/**
 * POST /api/vision/log
 * Receive and store visitor data from Python vision module
 * Can optionally require authentication, but typically called from unauth'd system
 */
router.post('/log', async (req, res) => {
  try {
    const visitorData = req.body;

    // Validate incoming data
    const validation = validateVisitorData(visitorData);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed',
        errors: validation.errors
      });
    }

    // Sanitize and normalize data
    const sanitized = {
      trackingId: String(visitorData.trackingId),
      timestamp: new Date(visitorData.timestamp),
      emotion: visitorData.emotion,
      estimatedAge: visitorData.estimatedAge,
      gender: visitorData.gender,
      confidence: visitorData.confidence || 0,
      faceDetected: visitorData.faceDetected !== false,
      metadata: visitorData.metadata || {}
    };

    // Create visitor log entry
    const log = new VisitorLog(sanitized);
    await log.save();

    // Update daily analytics
    try {
      await updateDailyAnalytics(sanitized);
    } catch (aggregationError) {
      console.warn('Failed to update daily analytics:', aggregationError);
      // Don't fail the whole request, just warn
    }

    // Broadcast real-time update via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.emit('new-visitor', {
        trackingId: sanitized.trackingId,
        emotion: sanitized.emotion,
        age: sanitized.estimatedAge,
        gender: sanitized.gender,
        confidence: sanitized.confidence
      });
    }

    res.status(201).json({
      message: 'Visitor data saved',
      id: log._id
    });
  } catch (error) {
    console.error('Vision log error:', error);
    res.status(500).json({ error: 'Failed to save visitor data' });
  }
});

/**
 * GET /api/vision/logs
 * Retrieve visitor logs with optional filters
 */
router.get('/logs', authMiddleware, async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      emotion,
      gender,
      limit = 100,
      skip = 0
    } = req.query;

    // Build filter object
    const filter = {};

    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) {
        filter.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.timestamp.$lte = end;
      }
    }

    if (emotion && emotion !== 'all') {
      filter.emotion = emotion;
    }

    if (gender && gender !== 'all') {
      filter.gender = gender;
    }

    // Execute query
    const logs = await VisitorLog.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    // Get total count
    const total = await VisitorLog.countDocuments(filter);

    res.json({
      logs,
      total,
      limit: parseInt(limit),
      skip: parseInt(skip),
      hasMore: parseInt(skip) + logs.length < total
    });
  } catch (error) {
    console.error('Vision logs error:', error);
    res.status(500).json({ error: 'Failed to retrieve logs' });
  }
});

/**
 * GET /api/vision/logs/:id
 * Get a specific visitor log
 */
router.get('/logs/:id', authMiddleware, async (req, res) => {
  try {
    const log = await VisitorLog.findById(req.params.id);
    
    if (!log) {
      return res.status(404).json({ error: 'Log not found' });
    }

    res.json({ log });
  } catch (error) {
    console.error('Get log error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ error: 'Invalid log ID' });
    }
    res.status(500).json({ error: 'Failed to retrieve log' });
  }
});

module.exports = router;
