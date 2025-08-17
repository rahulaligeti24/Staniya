const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { OAuth2Client } = require('google-auth-library');
const axios = require('axios');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'sthaniya-secret-key-2024';
const GOOGLE_CLIENT_ID = '947940324164-otntqkg63sr421g1qqr25pel3rso4ec9.apps.googleusercontent.com';
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

// Verification codes storage
const verificationCodes = new Map();

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Indian states for validation
const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Puducherry',
  'Chandigarh', 'Dadra and Nagar Haveli', 'Daman and Diu', 'Lakshadweep',
  'Ladakh', 'Jammu and Kashmir', 'Andaman and Nicobar Islands'
];

// Helper functions
const getLocationFromIP = async (ip) => {
  try {
    const response = await axios.get(`https://ipapi.co/${ip}/json/`);
    const data = response.data;
    
    return {
      state: data.region || null,
      city: data.city || null,
      country: data.country_name || null,
      latitude: data.latitude || null,
      longitude: data.longitude || null
    };
  } catch (error) {
    console.error('IP geolocation failed:', error);
    return null;
  }
};

const getClientIP = (req) => {
  return req.headers['x-forwarded-for'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         (req.connection.socket ? req.connection.socket.remoteAddress : null);
};

const sendVerificationCode = async (email, code) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Sthaniya - Email Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to Sthaniya!</h2>
          <p>Thank you for signing up. Please use the verification code below to complete your registration:</p>
          <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="color: #007bff; font-size: 32px; letter-spacing: 5px; margin: 0;">${code}</h1>
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't request this verification, please ignore this email.</p>
          <hr style="margin-top: 30px;">
          <p style="color: #666; font-size: 12px;">This is an automated message from Sthaniya. Please do not reply.</p>
        </div>
      `
    };
    
    await transporter.sendMail(mailOptions);
    return { status: "success", message: "Verification code sent" };
  } catch (err) {
    console.error("Send verification code error:", err);
    throw new Error("Failed to send verification code");
  }
};

const generateVerificationCode = () => {
  return crypto.randomInt(100000, 999999).toString();
};

// Clean up expired verification codes (run every 5 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [email, verification] of verificationCodes.entries()) {
    if (now > verification.expiresAt) {
      verificationCodes.delete(email);
    }
  }
}, 5 * 60 * 1000);

// Registration routes
const registerRoutes = (app) => {
  // Send verification code route
  app.post('/api/auth/send-verification', async (req, res) => {
    try {
      const { email, state } = req.body;

      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      // Generate verification code
      const code = generateVerificationCode();
      
      // Store code with expiration (10 minutes)
      verificationCodes.set(email, {
        code,
        expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
        attempts: 0,
        state: state || null,
        registrationType: 'email'
      });

      // Send email
      await sendVerificationCode(email, code);

      res.json({
        message: 'Verification code sent successfully',
        email
      });

    } catch (error) {
      console.error('Send verification error:', error);
      res.status(500).json({ message: error.message || 'Failed to send verification code' });
    }
  });

  // Email registration route
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password, verificationCode, state } = req.body;

      // Validation
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      if (!verificationCode) {
        return res.status(400).json({ message: 'Verification code is required' });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }

      // Check verification code
      const storedVerification = verificationCodes.get(email);
      
      if (!storedVerification) {
        return res.status(400).json({ message: 'Verification code not found. Please request a new one.' });
      }

      if (Date.now() > storedVerification.expiresAt) {
        verificationCodes.delete(email);
        return res.status(400).json({ message: 'Verification code has expired. Please request a new one.' });
      }

      if (storedVerification.attempts >= 3) {
        verificationCodes.delete(email);
        return res.status(400).json({ message: 'Too many verification attempts. Please request a new code.' });
      }

      if (storedVerification.code !== verificationCode) {
        storedVerification.attempts += 1;
        return res.status(400).json({ message: 'Invalid verification code' });
      }

      // Check if user already exists (double check)
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        verificationCodes.delete(email);
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Use state from verification or request body
      const userState = state || storedVerification.state;

      // Create new user
      const newUser = new User({
        name,
        email,
        password: hashedPassword,
        state: userState,
        authProvider: 'local',
        emailVerified: true
      });

      await newUser.save();

      // Clean up verification code
      verificationCodes.delete(email);

      // Generate JWT token
      const token = jwt.sign(
        { userId: newUser._id, email: newUser.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Return user data (without password)
      const userResponse = {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        state: newUser.state,
        role: newUser.role,
        authProvider: newUser.authProvider,
        emailVerified: newUser.emailVerified,
        createdAt: newUser.createdAt
      };

      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: userResponse
      });

    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Google registration route
  app.post('/api/auth/google-register', async (req, res) => {
    try {
      const { token, state } = req.body;
      const clientIP = getClientIP(req);

      // Verify Google token
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      const { email, name, picture, sub: googleId } = payload;

      // Check if user already exists
      const existingUser = await User.findOne({ 
        $or: [
          { email },
          { googleId }
        ]
      });

      if (existingUser) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      // Get location from IP if state not provided
      let detectedState = state;
      let locationData = null;

      if (!detectedState && clientIP) {
        locationData = await getLocationFromIP(clientIP);
        if (locationData && locationData.state) {
          // Check if detected state matches Indian states
          const matchedState = indianStates.find(s => 
            s.toLowerCase().includes(locationData.state.toLowerCase()) ||
            locationData.state.toLowerCase().includes(s.toLowerCase())
          );
          if (matchedState) {
            detectedState = matchedState;
          }
        }
      }

      // Generate verification code
      const code = generateVerificationCode();
      
      // Store verification data including Google info
      verificationCodes.set(email, {
        code,
        expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
        attempts: 0,
        googleData: {
          name,
          email,
          googleId,
          profilePicture: picture,
          state: detectedState,
          locationData
        },
        registrationType: 'google'
      });

      // Send verification email
      await sendVerificationCode(email, code);

      res.json({
        message: 'Verification code sent to your email',
        email,
        detectedState,
        registrationType: 'google'
      });

    } catch (error) {
      console.error('Google registration error:', error);
      res.status(500).json({ message: 'Google authentication failed' });
    }
  });

  // Google registration verification route
  app.post('/api/auth/verify-google-registration', async (req, res) => {
    try {
      const { email, verificationCode, state } = req.body;

      if (!verificationCode) {
        return res.status(400).json({ message: 'Verification code is required' });
      }

      // Check verification code
      const storedVerification = verificationCodes.get(email);
      
      if (!storedVerification || storedVerification.registrationType !== 'google') {
        return res.status(400).json({ message: 'Verification code not found. Please request a new one.' });
      }

      if (Date.now() > storedVerification.expiresAt) {
        verificationCodes.delete(email);
        return res.status(400).json({ message: 'Verification code has expired. Please request a new one.' });
      }

      if (storedVerification.attempts >= 3) {
        verificationCodes.delete(email);
        return res.status(400).json({ message: 'Too many verification attempts. Please request a new code.' });
      }

      if (storedVerification.code !== verificationCode) {
        storedVerification.attempts += 1;
        return res.status(400).json({ message: 'Invalid verification code' });
      }

      // Check if user already exists (double check)
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        verificationCodes.delete(email);
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      // Create user with Google data
      const { googleData } = storedVerification;
      const finalState = state || googleData.state;

      const newUser = new User({
        name: googleData.name,
        email: googleData.email,
        googleId: googleData.googleId,
        profilePicture: googleData.profilePicture,
        state: finalState,
        authProvider: 'google',
        emailVerified: true,
        location: googleData.locationData
      });

      await newUser.save();

      // Clean up verification code
      verificationCodes.delete(email);

      // Generate JWT token
      const jwtToken = jwt.sign(
        { userId: newUser._id, email: newUser.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Return user data
      const userResponse = {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        state: newUser.state,
        role: newUser.role,
        profilePicture: newUser.profilePicture,
        authProvider: newUser.authProvider,
        emailVerified: newUser.emailVerified,
        createdAt: newUser.createdAt
      };

      res.status(201).json({
        message: 'User registered successfully with Google',
        token: jwtToken,
        user: userResponse
      });

    } catch (error) {
      console.error('Google verification error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });
};

module.exports = registerRoutes;