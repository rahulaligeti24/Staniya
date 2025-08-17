const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'sthaniya-secret-key-2024';
const GOOGLE_CLIENT_ID = '947940324164-otntqkg63sr421g1qqr25pel3rso4ec9.apps.googleusercontent.com';
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

// Login routes
const loginRoutes = (app) => {
  // Normal Email/Password Login
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }

      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Check if user registered with Google
      if (user.authProvider === 'google' && !user.password) {
        return res.status(400).json({ message: 'Please sign in with Google' });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Return user data (without password)
      const userResponse = {
        _id: user._id,
        name: user.name,
        email: user.email,
        state: user.state,
        role: user.role,
        profilePicture: user.profilePicture,
        authProvider: user.authProvider,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt
      };

      res.json({
        message: 'Login successful',
        token,
        user: userResponse
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Google Login
  app.post('/api/auth/google-login', async (req, res) => {
    try {
      const { token } = req.body;

      // Verify Google token
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      const { email, name, picture, sub: googleId } = payload;

      // Find existing user
      const user = await User.findOne({ 
        $or: [
          { email },
          { googleId }
        ]
      });

      if (!user) {
        return res.status(404).json({ 
          message: 'No account found. Please register first.',
          shouldRegister: true
        });
      }

      // Update Google info if missing
      if (!user.googleId) {
        user.googleId = googleId;
        user.profilePicture = picture;
        await user.save();
      }

      // Generate JWT token
      const jwtToken = jwt.sign(
        { userId: user._id, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Return user data
      const userResponse = {
        _id: user._id,
        name: user.name,
        email: user.email,
        state: user.state,
        role: user.role,
        profilePicture: user.profilePicture,
        authProvider: user.authProvider,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt
      };

      res.json({
        message: 'Google login successful',
        token: jwtToken,
        user: userResponse
      });

    } catch (error) {
      console.error('Google login error:', error);
      res.status(500).json({ message: 'Google authentication failed' });
    }
  });

  // Get user profile
  app.get('/api/auth/profile', async (req, res) => {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];

      if (!token) {
        return res.status(401).json({ message: 'Access token required' });
      }

      const decoded = jwt.verify(token, JWT_SECRET);
      const userId = decoded.userId;
      
      const user = await User.findById(userId).select('-password');

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          state: user.state,
          profilePicture: user.profilePicture,
          authProvider: user.authProvider,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt
        }
      });

    } catch (error) {
      console.error('Profile fetch error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Update user profile
  app.put('/api/auth/profile', async (req, res) => {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];

      if (!token) {
        return res.status(401).json({ message: 'Access token required' });
      }

      const decoded = jwt.verify(token, JWT_SECRET);
      const userId = decoded.userId;
      
      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { name, state } = req.body;
      
      if (name) user.name = name;
      if (state) user.state = state;

      await user.save();

      res.json({
        message: 'Profile updated successfully',
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          state: user.state,
          profilePicture: user.profilePicture,
          authProvider: user.authProvider,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt
        }
      });

    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Logout route (optional - mainly for client-side token removal)
  app.post('/api/auth/logout', (req, res) => {
    res.json({ message: 'Logout successful' });
  });
};

module.exports = loginRoutes;