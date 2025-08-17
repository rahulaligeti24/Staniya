import React, { useState, useEffect, useRef } from 'react';
import { Search, Home, Users, User, Plus, Filter, Bell, Edit3, Heart, MessageCircle, Share, Send, MoreHorizontal } from 'lucide-react';

const Dashboard = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState({ name: 'User', state: 'Telangana' });
  const fileInputRef = useRef(null);

  const categories = [
    { value: 'all', label: 'All Categories', icon: '📚' },
    { value: 'food', label: 'Food', icon: '🍽️' },
    { value: 'tradition', label: 'Tradition', icon: '🏛️' },
    { value: 'arts & crafts', label: 'Arts & Crafts', icon: '🎨' },
    { value: 'festivals', label: 'Festivals', icon: '🎉' }
  ];

  const sidebarItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'community', icon: Users, label: 'Join Community' },
    { id: 'profile', icon: User, label: 'My Profile' },
    { id: 'create', icon: Plus, label: 'New Story' }
  ];

  const handleSidebarClick = (itemId) => {
    if (itemId === 'create') {
      setShowCreateStory(true);
    } else {
      setActiveSection(itemId);
    }
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'home':
        return <HomeSection 
          categories={categories}
          selectedCategory={selectedCategory}
          searchTerm={searchTerm}
          user={user}
        />;
      case 'search':
        return <SearchSection 
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />;
      case 'notifications':
        return <NotificationsSection user={user} />;
      case 'community':
        return <CommunitySection user={user} />;
      case 'profile':
        return <ProfileSection user={user} />;
      default:
        return <HomeSection 
          categories={categories}
          selectedCategory={selectedCategory}
          searchTerm={searchTerm}
          user={user}
        />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Top Header - Fixed at top */}
      <div className="bg-white border-b border-orange-100 px-6 py-3 fixed top-0 left-0 right-0 z-50 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-amber-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">S</span>
              </div>
              <h1 className="text-xl font-bold text-gray-800">Sthāniya</h1>
            </div>
            
            {/* Search Bar */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search for stories, traditions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white text-sm"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-gray-600 text-sm">Welcome, Rahul Afgeti</span>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-3 py-2 bg-orange-100 text-orange-600 rounded-full hover:bg-orange-200 transition-colors text-sm"
            >
              <Filter size={16} />
              <span>Filter</span>
            </button>
            <button className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium">
              Logout
            </button>
          </div>
        </div>

        {/* Filter Dropdown */}
        {showFilters && (
          <div className="mt-4 bg-white rounded-xl shadow-lg p-4 border border-orange-100">
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category.value}
                  onClick={() => setSelectedCategory(category.value)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-full text-sm transition-all duration-200 ${
                    selectedCategory === category.value
                      ? 'bg-gradient-to-r from-orange-400 to-amber-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-orange-100'
                  }`}
                >
                  <span>{category.icon}</span>
                  <span>{category.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex pt-16">
        {/* Sidebar - Fixed on left */}
        <div className="w-64 bg-white shadow-xl h-screen fixed left-0 top-16 border-r border-orange-100 overflow-y-auto">
          <div className="p-4">
            {/* Navigation */}
            <nav className="space-y-1">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSidebarClick(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 text-left ${
                    activeSection === item.id
                      ? 'bg-gradient-to-r from-orange-400 to-amber-500 text-white shadow-lg'
                      : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
                  }`}
                >
                  <item.icon size={18} />
                  <span className="font-medium text-sm">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 ml-64 min-h-screen">
          {/* Content Area */}
          <div className="p-6">
            {renderActiveSection()}
          </div>
        </div>
      </div>

      {/* Create Story Modal */}
      {showCreateStory && (
        <CreateStoryModal
          onClose={() => setShowCreateStory(false)}
          categories={categories.slice(1)}
          user={user}
          fileInputRef={fileInputRef}
        />
      )}
    </div>
  );
};

// Home Section Component
const HomeSection = ({ categories, selectedCategory, searchTerm, user }) => {
  const featuredStories = [
    {
      id: 1,
      title: 'The Story of Hyderabadi Biryani',
      description: 'A culinary journey through the history of this iconic dish',
      category: 'food',
      author: 'Radhika',
      timeAgo: '2 hours ago'
    },
    {
      id: 2,
      title: 'The Colorful World of Kalamkari',
      description: 'Exploring the rich textile art form of Telangana',
      category: 'arts & crafts',
      author: 'Ravi',
      timeAgo: '5 hours ago'
    },
    {
      id: 3,
      title: 'The Odissi Dance Tradition',
      description: 'An ancient dance form from eastern India',
      category: 'tradition',
      author: 'Ananya',
      timeAgo: '1 day ago'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-800 mb-2">
          Hi from {user.state}, 👋
        </h2>
        <p className="text-gray-600 text-lg">Share your story, discover others, and keep traditions alive</p>
      </div>

      {/* Featured Stories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {featuredStories.map((story) => (
          <StoryCard key={story.id} story={story} />
        ))}
      </div>

      {/* Recent Activity */}
      <div className="mt-12">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">Recent Stories</h3>
        <div className="space-y-4">
          <div className="text-center py-12 text-gray-500">
            <div className="text-4xl mb-4">📝</div>
            <p>No recent stories to show</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Search Section Component
const SearchSection = ({ categories, selectedCategory, setSelectedCategory, searchTerm, setSearchTerm }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Search Stories</h2>
      
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">🔍</div>
        <p>Search functionality will be implemented here</p>
      </div>
    </div>
  );
};

// Notifications Section Component  
const NotificationsSection = ({ user }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Notifications</h2>
      
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">🔔</div>
        <p>No notifications yet</p>
      </div>
    </div>
  );
};

// Community Section Component
const CommunitySection = ({ user }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Join Community</h2>
      
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">👥</div>
        <p>Community features will be implemented here</p>
      </div>
    </div>
  );
};

// Profile Section Component
const ProfileSection = ({ user }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">My Profile</h2>
      
      <div className="text-center py-12 text-gray-500">
        <div className="text-4xl mb-4">👤</div>
        <p>Profile management will be implemented here</p>
      </div>
    </div>
  );
};

// Story Card Component
const StoryCard = ({ story }) => {
  const [isLiked, setIsLiked] = useState(false);
  
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-orange-100 hover:shadow-xl transition-all duration-300 group">
      <div className="relative">
        <div className="h-48 bg-gradient-to-r from-orange-400 to-amber-500 flex items-center justify-center">
          <div className="text-white text-center">
            <div className="text-4xl mb-2">
              {story.category === 'food' && '🍽️'}
              {story.category === 'arts & crafts' && '🎨'}
              {story.category === 'tradition' && '🏛️'}
              {story.category === 'festivals' && '🎉'}
            </div>
            <div className="text-sm opacity-90">Cultural Story</div>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-amber-500 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {story.author.charAt(0)}
              </span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">{story.author}</h4>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>{story.timeAgo}</span>
                <span>•</span>
                <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded-full text-xs capitalize">
                  {story.category}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <h3 className="text-xl font-bold text-gray-800 mb-2">{story.title}</h3>
        <p className="text-gray-600 mb-4">{story.description}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsLiked(!isLiked)}
              className={`flex items-center space-x-1 ${
                isLiked ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
              } transition-colors duration-200`}
            >
              <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
              <span>12</span>
            </button>
            
            <button className="flex items-center space-x-1 text-gray-600 hover:text-blue-500 transition-colors duration-200">
              <MessageCircle size={18} />
              <span>5</span>
            </button>
            
            <button className="flex items-center space-x-1 text-gray-600 hover:text-green-500 transition-colors duration-200">
              <Share size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Create Story Modal Component
const CreateStoryModal = ({ onClose, categories, user, fileInputRef }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'food',
    file: null
  });
  const [filePreview, setFilePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    if (e.target.name === 'file') {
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
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 rounded-t-2xl">
          <div className="flex justify-between items-center">
            <h3 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
              <Edit3 size={24} className="text-orange-500" />
              <span>Create New Story</span>
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Story Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Give your story a compelling title..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Category *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              required
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.icon} {category.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Your Story *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={5}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              placeholder="Share your cultural experience, memories, traditions, or knowledge..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Upload Media
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-orange-400 transition-colors">
              <input
                type="file"
                name="file"
                ref={fileInputRef}
                onChange={handleChange}
                accept="image/*,.pdf"
                className="hidden"
                id="file-upload"
              />
              
              {filePreview ? (
                <div className="space-y-4">
                  {filePreview.type === 'image' ? (
                    <img
                      src={filePreview.url}
                      alt="Preview"
                      className="mx-auto max-h-48 rounded-lg"
                    />
                  ) : (
                    <div className="bg-gradient-to-r from-orange-400 to-amber-500 text-white p-6 rounded-lg">
                      <div className="text-4xl mb-2">📄</div>
                      <div className="font-semibold">{filePreview.name}</div>
                      <div className="text-sm opacity-90">
                        {(filePreview.size / 1024 / 1024).toFixed(1)}MB
                      </div>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, file: null });
                      setFilePreview(null);
                    }}
                    className="text-red-500 hover:text-red-700 font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="text-4xl mb-2">📁</div>
                  <div className="text-gray-600">
                    <span className="font-semibold text-orange-500">Click to upload</span> or drag and drop
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    Supports: JPG, PNG, GIF, PDF (max 10MB)
                  </div>
                </label>
              )}
            </div>
          </div>

          <div className="flex space-x-4 pt-6 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-400 to-amber-500 text-white rounded-xl hover:from-orange-500 hover:to-amber-600 font-semibold transition-all duration-200 disabled:opacity-70"
            >
              {loading ? 'Creating...' : 'Share Story'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;