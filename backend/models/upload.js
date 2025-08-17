const mongoose = require("mongoose");

const uploadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000
    },
    category: {
      type: String,
      required: true,
      enum: ['food', 'clothing', 'arts & crafts', 'festivals'],
      lowercase: true
    },
    state: {
      type: String,
      trim: true,
      maxlength: 50
    },
    fileName: String,
    originalName: String,
    fileType: { type: String, enum: ['image', 'pdf'] },
    fileSize: Number,
    mimeType: String,
    // Additional optional fields for future enhancements
    tags: [{
      type: String,
      trim: true,
      maxlength: 30
    }],
    likes: {
      type: Number,
      default: 0,
      min: 0
    },
    views: {
      type: Number,
      default: 0,
      min: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true // Adds createdAt & updatedAt automatically
  }
);

// Create indexes for better query performance
uploadSchema.index({ category: 1, createdAt: -1 });
uploadSchema.index({ state: 1, createdAt: -1 });
uploadSchema.index({ createdAt: -1 });

// Text index for search functionality
uploadSchema.index({
  name: 'text',
  description: 'text'
});

// Virtual for formatted creation date
uploadSchema.virtual('formattedCreatedAt').get(function() {
  return this.createdAt.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Method to increment views
uploadSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to increment likes
uploadSchema.methods.incrementLikes = function() {
  this.likes += 1;
  return this.save();
};

// Static method to find stories by category
uploadSchema.statics.findByCategory = function(category) {
  return this.find({ category: category.toLowerCase(), isActive: true })
    .sort({ createdAt: -1 });
};

// Static method to find stories by location - REMOVED
// This method is no longer needed since we removed location

// Static method to get popular stories
uploadSchema.statics.getPopular = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ likes: -1, views: -1 })
    .limit(limit);
};

// Pre-save middleware to validate and format data
uploadSchema.pre('save', function(next) {
  // Capitalize first letter of state
  if (this.state) {
    this.state = this.state.charAt(0).toUpperCase() + this.state.slice(1).toLowerCase();
  }
  
  next();
});

module.exports = mongoose.model("Upload", uploadSchema);