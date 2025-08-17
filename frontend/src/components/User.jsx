import React, { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import './css/User.css';
import { UserContext } from '../contexts/UserContext';
import { useNavigate } from 'react-router-dom';

const User = ({ stateKey }) => {
  const { user, logout } = useContext(UserContext);
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [stories, setStories] = useState([]);
  const [filteredStories, setFilteredStories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFileType, setSelectedFileType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const categories = [
    { value: 'all', label: 'All Categories', icon: '📚' },
    { value: 'food', label: 'Food', icon: '🍽️' },
    { value: 'tradition', label: 'Tradition', icon: '🏺' },
    { value: 'arts & crafts', label: 'Arts & Crafts', icon: '🎨' },
    { value: 'facts', label: 'Facts', icon: '📖' },
    { value: 'festivals', label: 'Festivals', icon: '🎉' }
  ];

  const fileTypes = [
    { value: 'all', label: 'All Types', icon: '📁' },
    { value: 'image', label: 'Images', icon: '🖼️' },
    { value: 'pdf', label: 'Documents', icon: '📄' }
  ];

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      fetchStories();
    }
  }, [user, stateKey]);

  useEffect(() => {
    filterStories();
  }, [stories, selectedCategory, selectedFileType, searchTerm]);

  const fetchStories = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/stories/all');
      const data = await res.json();
      setStories(data);
    } catch (err) {
      console.error('Failed to fetch stories:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterStories = () => {
    let filtered = stories;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(story => 
        story.category && story.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (selectedFileType !== 'all') {
      filtered = filtered.filter(story => 
        story.fileType && story.fileType.toLowerCase() === selectedFileType.toLowerCase()
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(story =>
        story.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        story.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredStories(filtered);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const handleFileTypeChange = (fileType) => {
    setSelectedFileType(fileType);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCreateStoryClick = () => setShowCreateStory(true);
  const handleCloseCreateStory = () => {
    setShowCreateStory(false);
    fetchStories();
  };

  const getFileIcon = (story) => {
    if (story.fileType === 'pdf') {
      return '📄';
    } else if (story.fileType === 'image' || story.image) {
      return '🖼️';
    }
    return '📁';
  };

  const handleFileView = (story) => {
    if (story.fileType === 'pdf') {
      window.open(`http://localhost:5000/api/stories/file/${story._id}`, '_blank');
    }
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2 className="app-title">Sthaniya</h2>
        </div>
        
        <nav className="sidebar-nav">
          <div className="nav-item active">
            <span className="nav-icon">🏠</span>
            Home
          </div>
          <div className="nav-item">
            <span className="nav-icon">🔍</span>
            Search
          </div>
          <div className="nav-item">
            <span className="nav-icon">🔔</span>
            Notifications
          </div>
          <div className="nav-item" onClick={handleCreateStoryClick}>
            <span className="nav-icon">✏️</span>
            New Story
          </div>
          <div className="nav-item">
            <span className="nav-icon">👤</span>
            My Profile
          </div>
          <div className="nav-item">
            <span className="nav-icon">👥</span>
            Join Community
          </div>
        </nav>
        
        <div className="sidebar-user">
          <div className="user-info">
            <div className="user-avatar">👤</div>
            <div className="user-details">
              <div className="user-name">{user?.name || 'User'}</div>
              <div className="user-location">{stateKey}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            <span className="nav-icon">🚪</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Hero Section */}
        <div className="hero-section">
          <div className="hero-content">
            <div className="hero-text">
              <h1>Hi from <strong className='state-name'>{stateKey}</strong>, 👋</h1>
              <p className="hero-subtitle">
                Share your story, discover others, and keep traditions alive
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="search-container">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search sstores..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="search-input"
            />
            <button className="filter-toggle-btn">Filter</button>
          </div>
        </div>

        {/* Filter Section */}
        <section className="filter-section">
          <div className="category-filters">
            {categories.map(category => (
              <button
                key={category.value}
                onClick={() => handleCategoryChange(category.value)}
                className={`filter-btn ${selectedCategory === category.value ? 'active' : ''}`}
              >
                <span className="filter-icon">{category.icon}</span>
                {category.label}
              </button>
            ))}
          </div>
        </section>

        {/* Stories Section */}
        <section className="stories-section">
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading stories...</p>
            </div>
          ) : (
            <div className="stories-grid">
              {filteredStories.length > 0 ? (
                filteredStories.map((story) => (
                  <div className="story-card" key={story._id}>
                    <div className="story-media">
                      {story.fileType === 'image' && story.image ? (
                        <img
                          src={`http://localhost:5000/uploads/${story.image}`}
                          alt={story.name}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : story.fileType === 'pdf' ? (
                        <div className="pdf-preview" onClick={() => handleFileView(story)}>
                          <div className="pdf-icon">📄</div>
                          <span className="pdf-label">PDF Document</span>
                          <span className="view-pdf">Click to view</span>
                        </div>
                      ) : (
                        <div className="no-media">
                          <span className="file-icon">{getFileIcon(story)}</span>
                        </div>
                      )}
                      
                      <div className="story-badges">
                        {story.category && (
                          <span className="category-badge">
                            {categories.find(c => c.value === story.category)?.icon} {story.category}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="story-content">
                      <div className="story-header">
                        <div className="story-author">
                          <span className="author-avatar">👤</span>
                          <span className="author-name">{story.author || 'Anonymous'}</span>
                        </div>
                        <div className="story-category">{story.category}</div>
                      </div>
                      <h4 className="story-title">{story.name}</h4>
                      <p className="story-description">{story.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    {searchTerm || selectedCategory !== 'all' ? '🔍' : '📝'}
                  </div>
                  <h4>
                    {searchTerm || selectedCategory !== 'all'
                      ? 'No stories found'
                      : `No stories yet for ${stateKey}`
                    }
                  </h4>
                  <p>
                    {searchTerm || selectedCategory !== 'all'
                      ? 'Try adjusting your search criteria or filters'
                      : 'Be the first to share your cultural story!'
                    }
                  </p>
                  {!searchTerm && selectedCategory === 'all' && (
                    <button className="empty-state-btn" onClick={handleCreateStoryClick}>
                      Create First Story
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {showCreateStory && (
        <CreateStoryModal
          onClose={handleCloseCreateStory}
          user={user}
          stateKey={stateKey}
          fileInputRef={fileInputRef}
        />
      )}
    </div>
  );
};

const CreateStoryModal = ({ onClose, user, stateKey, fileInputRef }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "food",
    file: null,
    state: stateKey,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [filePreview, setFilePreview] = useState(null);

  const categories = [
    { value: 'food', label: 'Food', icon: '🍽️' },
    { value: 'tradition', label: 'Tradition', icon: '🏺' },
    { value: 'arts & crafts', label: 'Arts & Crafts', icon: '🎨' },
    { value: 'facts', label: 'Facts', icon: '📖' },
    { value: 'festivals', label: 'Festivals', icon: '🎉' }
  ];

  const handleChange = (e) => {
    if (e.target.name === "file") {
      const file = e.target.files[0];
      setFormData({ ...formData, file });
      handleFilePreview(file);
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleFilePreview = (file) => {
    if (file) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => setFilePreview({ type: 'image', url: e.target.result });
        reader.readAsDataURL(file);
      } else if (file.type === 'application/pdf') {
        setFilePreview({ type: 'pdf', name: file.name, size: file.size });
      }
    } else {
      setFilePreview(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        setFormData({ ...formData, file });
        handleFilePreview(file);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.description || !formData.file) {
      setError("Please fill in all fields and select a file.");
      setSuccess("");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("category", formData.category);
    data.append("state", formData.state);
    data.append("file", formData.file);

    try {
      const res = await axios.post("http://localhost:5000/api/stories/upload", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess(res.data.message || "Story created successfully!");

      setFormData({
        name: "",
        description: "",
        category: "food",
        file: null,
        state: stateKey,
      });
      setFilePreview(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content create-story-modal">
        <div className="modal-header">
          <h3>
            <span className="modal-icon">✨</span>
            Create Your Cultural Story in {stateKey}
          </h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {error && (
          <div className="error-message">
            <span className="message-icon">⚠️</span>
            {error}
          </div>
        )}
        {success && (
          <div className="success-message">
            <span className="message-icon">✅</span>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="story-form">
          <div className="form-group">
            <label htmlFor="name">Story Title *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Give your story a compelling title"
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <div className="select-wrapper">
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="form-select"
              >
                {categories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.icon} {category.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Your Story *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Share your cultural experience, memories, traditions, or knowledge..."
              required
              className="form-textarea"
            />
          </div>

          <div className="form-group">
            <label>Upload File * (Images or PDF documents)</label>
            <div 
              className={`file-drop-zone ${dragActive ? 'drag-active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                id="file"
                name="file"
                accept="image/*,.pdf"
                ref={fileInputRef}
                onChange={handleChange}
                required
                className="file-input"
              />
              
              {filePreview ? (
                <div className="file-preview">
                  {filePreview.type === 'image' ? (
                    <img src={filePreview.url} alt="Preview" className="preview-image" />
                  ) : (
                    <div className="pdf-preview-upload">
                      <span className="pdf-icon">📄</span>
                      <span className="pdf-name">{filePreview.name}</span>
                      <span className="pdf-size">{(filePreview.size / 1024 / 1024).toFixed(1)}MB</span>
                    </div>
                  )}
                  <button 
                    type="button" 
                    className="remove-file"
                    onClick={() => {
                      setFormData({ ...formData, file: null });
                      setFilePreview(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="drop-zone-content">
                  <div className="drop-zone-icon">📁</div>
                  <p className="drop-zone-text">
                    Drag and drop your file here, or <span className="upload-link">browse</span>
                  </p>
                  <p className="file-types">Supports: JPG, PNG, GIF, PDF (max 10MB)</p>
                </div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="btn-spinner"></span>
                  Creating...
                </>
              ) : (
                <>
                  <span className="btn-icon">✨</span>
                  Create Story
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default User;