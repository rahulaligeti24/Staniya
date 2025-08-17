const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Upload = require('../models/upload'); // Adjust path as needed

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // Increased to 10MB to accommodate PDFs
  },
  fileFilter: function (req, file, cb) {
    // Check if file is an image or PDF
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only image files and PDF files are allowed!'), false);
    }
  }
});

// Helper function to determine file type
const getFileType = (mimetype) => {
  if (mimetype.startsWith('image/')) {
    return 'image';
  } else if (mimetype === 'application/pdf') {
    return 'pdf';
  }
  return 'unknown';
};

// POST route to create a new story with file upload (image or PDF)
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { name, description, category, state } = req.body;

    // Validate required fields
    if (!name || !description || !category) {
      return res.status(400).json({ 
        message: 'Name, description, and category are required' 
      });
    }

    if (!req.file) {
      return res.status(400).json({ 
        message: 'File is required' 
      });
    }

    // Validate category
    const validCategories = ['food', 'clothing', 'arts & crafts', 'festivals'];
    if (!validCategories.includes(category.toLowerCase())) {
      return res.status(400).json({ 
        message: 'Invalid category. Must be one of: food, clothing, arts & crafts, festivals' 
      });
    }

    // Determine file type
    const fileType = getFileType(req.file.mimetype);

    // Create new story
    const newStory = new Upload({
      name,
      description,
      category: category.toLowerCase(),
      state: state || '',
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileType: fileType,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      // Keep 'image' field for backward compatibility, but now it stores any file
      image: req.file.filename
    });

    await newStory.save();

    res.status(201).json({
      message: 'Story created successfully!',
      story: newStory
    });

  } catch (error) {
    console.error('Error creating story:', error);
    
    // Delete uploaded file if database save fails
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
    
    res.status(500).json({ 
      message: 'Failed to create story',
      error: error.message 
    });
  }
});

// GET route to fetch all stories with optional filtering
router.get('/all', async (req, res) => {
  try {
    const { category, state, search, fileType } = req.query;
    let filter = {};

    // Add filters based on query parameters
    if (category && category !== 'all') {
      filter.category = category.toLowerCase();
    }

    if (state) {
      filter.state = state;
    }

    // Filter by file type (image or pdf)
    if (fileType && ['image', 'pdf'].includes(fileType.toLowerCase())) {
      filter.fileType = fileType.toLowerCase();
    }

    // Add text search across multiple fields
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const stories = await Upload.find(filter)
      .sort({ createdAt: -1 }) // Sort by newest first
      .limit(100); // Limit to 100 stories

    res.status(200).json(stories);
  } catch (error) {
    console.error('Error fetching stories:', error);
    res.status(500).json({ 
      message: 'Failed to fetch stories',
      error: error.message 
    });
  }
});

// GET route to fetch stories by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { fileType } = req.query;
    const validCategories = ['food', 'clothing', 'arts & crafts', 'festivals'];
    
    if (!validCategories.includes(category.toLowerCase())) {
      return res.status(400).json({ 
        message: 'Invalid category' 
      });
    }

    let filter = { category: category.toLowerCase() };
    
    // Add file type filter if specified
    if (fileType && ['image', 'pdf'].includes(fileType.toLowerCase())) {
      filter.fileType = fileType.toLowerCase();
    }

    const stories = await Upload.find(filter)
      .sort({ createdAt: -1 });

    res.status(200).json(stories);
  } catch (error) {
    console.error('Error fetching stories by category:', error);
    res.status(500).json({ 
      message: 'Failed to fetch stories by category',
      error: error.message 
    });
  }
});

// GET route to fetch stories by file type
router.get('/type/:fileType', async (req, res) => {
  try {
    const { fileType } = req.params;
    
    if (!['image', 'pdf'].includes(fileType.toLowerCase())) {
      return res.status(400).json({ 
        message: 'Invalid file type. Must be either "image" or "pdf"' 
      });
    }

    const stories = await Upload.find({ fileType: fileType.toLowerCase() })
      .sort({ createdAt: -1 });

    res.status(200).json(stories);
  } catch (error) {
    console.error('Error fetching stories by file type:', error);
    res.status(500).json({ 
      message: 'Failed to fetch stories by file type',
      error: error.message 
    });
  }
});

// GET route to fetch a single story by ID
router.get('/:id', async (req, res) => {
  try {
    const story = await Upload.findById(req.params.id);
    
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    res.status(200).json(story);
  } catch (error) {
    console.error('Error fetching story:', error);
    res.status(500).json({ 
      message: 'Failed to fetch story',
      error: error.message 
    });
  }
});

// GET route to download/view file
router.get('/file/:id', async (req, res) => {
  try {
    const story = await Upload.findById(req.params.id);
    
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    const filePath = path.join(uploadsDir, story.fileName || story.image);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Set appropriate headers based on file type
    if (story.fileType === 'pdf') {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${story.originalName || story.fileName}"`);
    } else {
      res.setHeader('Content-Type', story.mimeType || 'image/jpeg');
    }

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error('Error serving file:', error);
    res.status(500).json({ 
      message: 'Failed to serve file',
      error: error.message 
    });
  }
});

// GET route to get story statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const totalStories = await Upload.countDocuments();
    
    const categoryCounts = await Upload.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const locationCounts = await Upload.aggregate([
      { $group: { _id: '$state', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 } // Top 10 states
    ]);

    const stateCounts = await Upload.aggregate([
      { $group: { _id: '$state', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Add file type statistics
    const fileTypeCounts = await Upload.aggregate([
      { $group: { _id: '$fileType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      totalStories,
      categoryCounts,
      locationCounts,
      stateCounts,
      fileTypeCounts
    });
  } catch (error) {
    console.error('Error fetching story statistics:', error);
    res.status(500).json({ 
      message: 'Failed to fetch story statistics',
      error: error.message 
    });
  }
});

// DELETE route to delete a story
router.delete('/:id', async (req, res) => {
  try {
    const story = await Upload.findById(req.params.id);
    
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    // Delete the file
    const filePath = path.join(uploadsDir, story.fileName || story.image);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Upload.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Story deleted successfully' });
  } catch (error) {
    console.error('Error deleting story:', error);
    res.status(500).json({ 
      message: 'Failed to delete story',
      error: error.message 
    });
  }
});

module.exports = router;