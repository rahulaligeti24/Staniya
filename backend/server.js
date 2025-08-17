const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

// Import route modules
const StoryRoutes = require('./routes/stories');
const registerRoutes = require('./routes/register');
const loginRoutes = require('./routes/login');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'sthaniya-secret-key-2024';

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the "uploads" folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request validation middleware to catch malformed URLs
app.use((req, res, next) => {
  try {
    // Basic URL validation
    if (req.url && req.url.includes('://')) {
      // If URL contains protocol, it might be malformed
      const cleanUrl = req.url.replace(/https?:\/\/[^\/]+/, '');
      req.url = cleanUrl || '/';
    }
    next();
  } catch (error) {
    console.error('URL parsing error:', error);
    res.status(400).json({ message: 'Invalid request URL' });
  }
});

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sthaniya', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Sthaniya API is running!' });
});

// Initialize authentication routes
registerRoutes(app);
loginRoutes(app);

// Other routes
app.use('/api/stories', StoryRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Sthaniya server running on port ${PORT}`);
});