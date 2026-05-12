const express = require('express');
const jwt = require('jsonwebtoken');
const AdminUser = require('../models/AdminUser');
const authMiddleware = require('../middleware/auth');
const { validateAuthData } = require('../utils/validation');

const router = express.Router();

// Demo mode: in-memory user storage when MongoDB is unavailable
let demoUsers = [
  {
    _id: 'demo-admin-1',
    email: 'admin@test.com',
    password: 'Test@1234',
    name: 'Demo Admin',
    role: 'manager'
  }
];

/**
 * POST /api/auth/signup
 * Register a new admin user
 */
router.post('/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validate input
    const validation = validateAuthData(email, password);
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Name is required' });
    }

    // Try to use MongoDB, fallback to demo mode
    try {
      // Check if user already exists
      const existingUser = await AdminUser.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'User with this email already exists' });
      }

      // Create new user
      const user = new AdminUser({
        email,
        password,
        name: name.trim(),
        role: 'manager'
      });

      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (dbError) {
      // Demo mode: use in-memory storage
      const existingDemoUser = demoUsers.find(u => u.email === email);
      if (existingDemoUser) {
        return res.status(400).json({ error: 'User with this email already exists' });
      }

      const newDemoUser = {
        _id: `demo-user-${Date.now()}`,
        email,
        password,
        name: name.trim(),
        role: 'manager'
      };

      demoUsers.push(newDemoUser);

      const token = jwt.sign(
        { userId: newDemoUser._id, email: newDemoUser.email, role: newDemoUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'User registered successfully (demo mode)',
        token,
        user: {
          id: newDemoUser._id,
          email: newDemoUser.email,
          name: newDemoUser.name,
          role: newDemoUser.role
        }
      });
    }
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

/**
 * POST /api/auth/login
 * Authenticate admin user
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    const validation = validateAuthData(email, password);
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    // Try MongoDB first, fallback to demo mode
    try {
      // Find user (include password field)
      const user = await AdminUser.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Check password
      const isPasswordValid = await user.matchPassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (dbError) {
      // Demo mode: check in-memory storage
      const demoUser = demoUsers.find(u => u.email === email && u.password === password);
      if (!demoUser) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const token = jwt.sign(
        { userId: demoUser._id, email: demoUser.email, role: demoUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        message: 'Login successful (demo mode)',
        token,
        user: {
          id: demoUser._id,
          email: demoUser.email,
          name: demoUser.name,
          role: demoUser.role
        }
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login' });
  }
});

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
router.get('/me', authMiddleware, async (req, res) => {
  try {
    // Try MongoDB first
    try {
      const user = await AdminUser.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          createdAt: user.createdAt
        }
      });
    } catch (dbError) {
      // Demo mode: check in-memory storage
      const demoUser = demoUsers.find(u => u._id === req.user.userId);
      if (!demoUser) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        user: {
          id: demoUser._id,
          email: demoUser.email,
          name: demoUser.name,
          role: demoUser.role
        }
      });
    }
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

/**
 * POST /api/auth/logout
 * Logout user (mostly client-side, server just validates token)
 */
router.post('/logout', authMiddleware, (req, res) => {
  res.json({ message: 'Logout successful' });
});

module.exports = router;
