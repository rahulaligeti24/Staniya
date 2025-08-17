// models/User.js
const mongoose = require('mongoose');

// Indian States enum for validation
const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh', 
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Delhi'
];

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    // Not required for Google users
    required: function() {
      return this.authProvider === 'local';
    }
  },
  state: {
    type: String,
    required: true,
    enum: INDIAN_STATES,
    index: true // Add index for better query performance
  },
  role: {
    type: String,
    enum: ['user'],
    default: 'user'
  },
  authProvider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local'
  },
  googleId: {
    type: String,
    sparse: true // Allows multiple null values
  },
  profilePicture: {
    type: String,
    default: ''
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  // Additional fields for email verification
  verificationToken: {
    type: String,
    default: null
  },
  verificationTokenExpires: {
    type: Date,
    default: null
  },
  // Password reset fields (for future use)
  resetPasswordToken: {
    type: String,
    default: null
  },
  resetPasswordExpires: {
    type: Date,
    default: null
  },
  // Account status
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  },
  // Geolocation data (for analytics/recommendations)
  locationData: {
    ip: {
      type: String,
      default: null
    },
    detectedState: {
      type: String,
      default: null
    },
    registrationLocation: {
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      accuracy: { type: Number, default: null }
    }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });
userSchema.index({ verificationToken: 1 });
userSchema.index({ resetPasswordToken: 1 });
userSchema.index({ state: 1 });
userSchema.index({ authProvider: 1 });

// Compound index for state-based queries
userSchema.index({ state: 1, isActive: 1 });
userSchema.index({ state: 1, authProvider: 1 });

// Virtual for full name (if you want to split first/last name later)
userSchema.virtual('displayName').get(function() {
  return this.name;
});

// Virtual for location display
userSchema.virtual('locationDisplay').get(function() {
  return this.state;
});

// Method to check if account is verified
userSchema.methods.isVerified = function() {
  return this.emailVerified || this.authProvider === 'google';
};

// Method to update last login
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save();
};

// Method to update location data
userSchema.methods.updateLocationData = function(locationInfo) {
  if (!this.locationData) {
    this.locationData = {};
  }
  
  if (locationInfo.ip) this.locationData.ip = locationInfo.ip;
  if (locationInfo.detectedState) this.locationData.detectedState = locationInfo.detectedState;
  if (locationInfo.coordinates) {
    this.locationData.registrationLocation = locationInfo.coordinates;
  }
  
  return this.save();
};

// Static method to get users by state
userSchema.statics.findByState = function(state) {
  return this.find({ state: state, isActive: true });
};

// Static method to get state statistics
userSchema.statics.getStateStats = function() {
  return this.aggregate([
    { $match: { isActive: true } },
    { 
      $group: { 
        _id: '$state', 
        count: { $sum: 1 },
        googleUsers: { 
          $sum: { 
            $cond: [{ $eq: ['$authProvider', 'google'] }, 1, 0] 
          } 
        },
        localUsers: { 
          $sum: { 
            $cond: [{ $eq: ['$authProvider', 'local'] }, 1, 0] 
          } 
        }
      } 
    },
    { $sort: { count: -1 } }
  ]);
};

// Pre-save middleware to validate state
userSchema.pre('save', function(next) {
  if (this.state && !INDIAN_STATES.includes(this.state)) {
    next(new Error(`Invalid state: ${this.state}. Must be one of the Indian states.`));
  } else {
    next();
  }
});

module.exports = mongoose.model('User', userSchema);