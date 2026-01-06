import React, { useState, useEffect } from 'react';
import {
  Search, MapPin, Briefcase, DollarSign, Phone, Mail, MessageSquare,
  FileText, Award, CheckCircle, Clock, User, Home, X, Filter, Users, Menu, Package,
  Eye, Download, Share2, Copy, Link2, Check, Building2
} from 'lucide-react';

const ManpowerFinder = () => {
  const [searchFilters, setSearchFilters] = useState({
    jobTitle: '',
    location: '',
    availabilityStatus: ''
  });

  const [universalSearchQuery, setUniversalSearchQuery] = useState('');

  const [manpowerList, setManpowerList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [inquiryModal, setInquiryModal] = useState({ 
    open: false, 
    manpowerId: null, 
    professionalEmail: null, 
    professionalName: null 
  });

   // Add share modal state
  const [shareModal, setShareModal] = useState({
    open: false,
    profileId: null,
    profileName: null,
    jobTitle: null
  });

  const [copySuccess, setCopySuccess] = useState(false);
  
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });


  const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api/manpower-search`;

  useEffect(() => {
    fetchManpower();
  }, []);

  const fetchManpower = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Check if URL has profile ID parameter BEFORE fetching
      const urlParams = new URLSearchParams(window.location.search);
      const profileId = urlParams.get('profile');
      
      const response = await fetch(`${API_BASE}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      const data = await response.json();

      if (data.success) {
        if (profileId) {
          console.log('🔍 Filtering for profile ID:', profileId);
          const specificProfile = data.manpower.find(p => p.id.toString() === profileId);
          
          if (specificProfile) {
            console.log('✅ Found specific profile:', specificProfile.first_name, specificProfile.last_name);
            setManpowerList([specificProfile]);
            
            // Auto-open profile details after a short delay
            setTimeout(() => {
              handleViewProfile(specificProfile.id);
            }, 500);
          } else {
            console.log('⚠️ Profile ID not found, showing all');
            setManpowerList(data.manpower);
          }
        } else {
          console.log('📋 No profile ID in URL, showing all');
          setManpowerList(data.manpower);
        }
      } else {
        setError(data.message || 'Failed to load manpower profiles');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setError('Error loading manpower profiles');
    } finally {
      setLoading(false);
    }
  };

  const handleUniversalSearch = async () => {
    if (!universalSearchQuery.trim()) return;

    setLoading(true);
    setError('');

    try {
      console.log('🔍 Universal search from ManpowerFinder:', universalSearchQuery.trim());
      
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/universal-search?query=${encodeURIComponent(universalSearchQuery.trim())}`
      );
      const data = await response.json();

      console.log('📊 Universal search results:', data);

      if (data.success) {
        // Show only manpower results on this page
        setManpowerList(data.manpower || []);
        
        if ((data.manpower?.length || 0) === 0) {
          setError(`No professionals found matching "${universalSearchQuery}". Try the Equipment page for equipment results.`);
        } else {
          setError(''); // Clear any previous errors
        }
      } else {
        setManpowerList([]);
        setError('No results found');
      }
    } catch (error) {
      console.error('❌ Universal search error:', error);
      setError('Error searching. Please try again.');
      setManpowerList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUniversalSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleUniversalSearch();
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(searchFilters)
      });

      const data = await response.json();

      if (data.success) {
        setManpowerList(data.manpower);
        if (data.manpower.length === 0) {
          setError('No professionals found matching your criteria');
        }
      }
    } catch (error) {
      console.error('Search error:', error);
      setError('Error searching manpower profiles');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchFilters({
      jobTitle: '',
      location: '',
      availabilityStatus: ''
    });
    setUniversalSearchQuery('');
    setError('');
    fetchManpower();
  };

  const handleViewProfile = async (manpowerId) => {
    try {
      const response = await fetch(`${API_BASE}/details/${manpowerId}`);
      const data = await response.json();

      if (data.success) {
        setSelectedProfile(data.profile);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const openInquiryModal = (manpowerId, professionalEmail, professionalName) => {
    setInquiryModal({ open: true, manpowerId, professionalEmail, professionalName });
    setInquiryForm({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  const closeInquiryModal = () => {
    setInquiryModal({ open: false, manpowerId: null, professionalEmail: null, professionalName: null });
    setInquiryForm({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/inquiry/manpower`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          manpowerId: inquiryModal.manpowerId,
          ...inquiryForm
        })
      });

      const data = await response.json();
      
      if (data.success) {
        alert('✅ ' + data.message);
        closeInquiryModal();
      } else {
        alert('❌ ' + (data.message || 'Failed to send inquiry'));
      }
    } catch (error) {
      console.error('Inquiry error:', error);
      alert('❌ Error sending inquiry. Please try again.');
    }
  };

const openShareModal = (profileId, profileName, jobTitle) => {
  setShareModal({ 
    open: true, 
    profileId, 
    profileName, 
    jobTitle 
  });
  setCopySuccess(false);
};

// Close Share Modal
const closeShareModal = () => {
  setShareModal({ 
    open: false, 
    profileId: null, 
    profileName: null, 
    jobTitle: null 
  });
  setCopySuccess(false);
};

// Copy Link to Clipboard
const handleCopyLink = () => {
  const profileUrl = `${window.location.origin}/manpower-finder?profile=${shareModal.profileId}`;
  
  navigator.clipboard.writeText(profileUrl).then(() => {
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
    alert('Failed to copy link. Please try again.');
  });
};

// Share via WhatsApp
const handleShareWhatsApp = () => {
  const profileUrl = `${window.location.origin}/manpower-finder?profile=${shareModal.profileId}`;
  const message = `Check out ${shareModal.profileName}'s profile on Find-Hire.Co!\n\n${shareModal.jobTitle}\n\n${profileUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
};

// Share via Email
const handleShareEmail = () => {
  const profileUrl = `${window.location.origin}/manpower-finder?profile=${shareModal.profileId}`;
  const subject = `Check out ${shareModal.profileName} on Find-Hire.Co`;
  const body = `I found this professional on Find-Hire.Co:\n\nName: ${shareModal.profileName}\nRole: ${shareModal.jobTitle}\n\nView Profile: ${profileUrl}`;
  window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

  if (loading && manpowerList.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading professionals...</p>
        </div>
      </div>
    );
  }

  // Profile Detail Modal
  if (selectedProfile) {
    return (
      <div className="min-h-screen bg-gray-100">
        {/* Inquiry Modal */}
        {inquiryModal.open && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-4 border-b border-gray-200 sticky top-0 bg-white">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900">Send Inquiry</h2>
                  <button
                    onClick={closeInquiryModal}
                    className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  To: <strong>{inquiryModal.professionalName}</strong>
                </p>
              </div>

              <form onSubmit={handleSendInquiry} className="p-4 space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={inquiryForm.name}
                    onChange={(e) => setInquiryForm({...inquiryForm, name: e.target.value})}
                    className="w-full px-3 py-2 text-sm border rounded-lg outline-none border-gray-300 focus:ring-2 focus:ring-teal-500"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">Your Email *</label>
                  <input
                    type="email"
                    required
                    value={inquiryForm.email}
                    onChange={(e) => setInquiryForm({...inquiryForm, email: e.target.value})}
                    className="w-full px-3 py-2 text-sm border rounded-lg outline-none border-gray-300 focus:ring-2 focus:ring-teal-500"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">Phone Number</label>
                  <input
                    type="tel"
                    value={inquiryForm.phone}
                    onChange={(e) => setInquiryForm({...inquiryForm, phone: e.target.value})}
                    className="w-full px-3 py-2 text-sm border rounded-lg outline-none border-gray-300 focus:ring-2 focus:ring-teal-500"
                    placeholder="+1234567890"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">Subject</label>
                  <input
                    type="text"
                    value={inquiryForm.subject}
                    onChange={(e) => setInquiryForm({...inquiryForm, subject: e.target.value})}
                    className="w-full px-3 py-2 text-sm border rounded-lg outline-none border-gray-300 focus:ring-2 focus:ring-teal-500"
                    placeholder="Job inquiry"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-900">Message *</label>
                  <textarea
                    required
                    value={inquiryForm.message}
                    onChange={(e) => setInquiryForm({...inquiryForm, message: e.target.value})}
                    className="w-full px-3 py-2 text-sm border rounded-lg outline-none resize-none border-gray-300 focus:ring-2 focus:ring-teal-500"
                    rows="3"
                    placeholder="I'm interested in hiring you for..."
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeInquiryModal}
                    className="flex-1 px-4 py-2 text-sm border rounded-lg font-medium transition-colors border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 text-sm rounded-lg font-medium transition-colors text-white bg-teal-600 hover:bg-teal-700"
                  >
                    Send
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Share Modal */}
{shareModal.open && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-teal-600" />
            Share Profile
          </h2>
          <button
            onClick={closeShareModal}
            className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* Profile Preview */}
        <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg p-4 mb-6 border border-teal-200">
          <h3 className="font-bold text-gray-900 mb-1">{shareModal.profileName}</h3>
          <p className="text-sm text-teal-600 font-medium">{shareModal.jobTitle}</p>
        </div>

        {/* Share Options */}
        <div className="space-y-3">
          {/* Copy Link */}
          <button
            onClick={handleCopyLink}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg border-2 border-gray-200 hover:border-teal-500 hover:bg-teal-50 transition-all group"
          >
            <div className="flex items-center gap-3">
              {copySuccess ? (
                <Check className="w-5 h-5 text-green-600" />
              ) : (
                <Copy className="w-5 h-5 text-gray-600 group-hover:text-teal-600" />
              )}
              <div className="text-left">
                <p className="font-medium text-gray-900">
                  {copySuccess ? 'Link Copied!' : 'Copy Link'}
                </p>
                <p className="text-xs text-gray-500">
                  Share via clipboard
                </p>
              </div>
            </div>
            <Link2 className="w-4 h-4 text-gray-400 group-hover:text-teal-600" />
          </button>

          {/* WhatsApp */}
          <button
            onClick={handleShareWhatsApp}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg border-2 border-gray-200 hover:border-green-500 hover:bg-green-50 transition-all group"
          >
            <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-green-600" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Share on WhatsApp</p>
                <p className="text-xs text-gray-500">Send to contacts</p>
              </div>
            </div>
            <svg className="w-4 h-4 text-gray-400 group-hover:text-green-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 5l7 7-7 7"/>
            </svg>
          </button>

          {/* Email */}
          <button
            onClick={handleShareEmail}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all group"
          >
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-blue-600" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Share via Email</p>
                <p className="text-xs text-gray-500">Send through email</p>
              </div>
            </div>
            <svg className="w-4 h-4 text-gray-400 group-hover:text-blue-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 5l7 7-7 7"/>
            </svg>
          </button>
        </div>

        {/* Info Text */}
        <div className="mt-6 p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 text-center">
            <span className="font-medium">💡 Tip:</span> Anyone with the link can view this profile
          </p>
        </div>
      </div>
    </div>
  </div>
)}

        {/* Top Bar */}
        <div className="bg-white shadow-sm border-b sticky top-0 z-30">
          <div className="max-w-6xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedProfile(null)}
                className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors text-gray-900"
              >
                <X className="w-5 h-5" />
                <span className="font-medium">Back</span>
              </button>

              <a href="/" className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors text-gray-900">
                <Home className="w-5 h-5" />
                <span>Home</span>
              </a>
            </div>
          </div>
        </div>

       {/* Profile Details */}
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-start gap-6 mb-6 pb-6 border-b">
  <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-gray-200 flex-shrink-0 ring-4 ring-teal-600">
    {selectedProfile.profile_photo ? (
      <img
        src={selectedProfile.profile_photo}
        alt={`${selectedProfile.first_name} ${selectedProfile.last_name}`}
        className="w-full h-full object-cover"
      />
    ) : (
      <div className="w-full h-full flex items-center justify-center">
        <User className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" />
      </div>
    )}
  </div>

  <div className="flex-1 min-w-0">
    <h1 className="text-lg sm:text-2xl font-bold mb-1 text-gray-900">
      {selectedProfile.first_name} {selectedProfile.last_name}
    </h1>
    <p className="text-base sm:text-lg font-semibold mb-3 text-teal-600">
      {selectedProfile.job_title}
    </p>

    <div className="flex flex-wrap gap-2 mb-3">
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gray-100 text-xs sm:text-sm">
        <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
        <span className="font-medium text-gray-900">{selectedProfile.location}</span>
      </div>

      {selectedProfile.rate && (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gray-100 text-xs sm:text-sm">
          <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
          <span className="font-medium text-gray-900">{selectedProfile.rate}</span>
        </div>
      )}

      {selectedProfile.availability_status === 'available' ? (
        <div className="flex items-center gap-1.5 px-3 py-1 bg-green-100 rounded-lg text-xs sm:text-sm">
          <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
          <span className="font-semibold text-green-700">Available</span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 px-3 py-1 bg-orange-100 rounded-lg text-xs sm:text-sm">
          <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-orange-600" />
          <span className="font-semibold text-orange-700">Busy</span>
        </div>
      )}
    </div>

   {selectedProfile.profile_description && (
  <p className="text-xs sm:text-sm leading-relaxed text-gray-600">
    {selectedProfile.profile_description}
  </p>
)}
  </div>

  {/* Action Buttons - Right Side */}
  <div className="hidden sm:flex gap-2 flex-shrink-0">
    <button
      onClick={() => window.open(`tel:${selectedProfile.mobile_number}`)}
      className="w-12 h-12 rounded-full flex items-center justify-center bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-md hover:shadow-lg"
      title="Call"
    >
      <Phone className="w-5 h-5" />
    </button>
    
    {selectedProfile.whatsapp_number && (
      <button
        onClick={() => window.open(`https://wa.me/${selectedProfile.whatsapp_number.replace(/[^0-9]/g, '')}`)}
        className="w-12 h-12 rounded-full flex items-center justify-center bg-green-500 text-white hover:bg-green-600 transition-all shadow-md hover:shadow-lg"
        title="WhatsApp"
      >
        <MessageSquare className="w-5 h-5" />
      </button>
    )}
    
    <button
      onClick={() => {
        openInquiryModal(
          selectedProfile.id,
          selectedProfile.email,
          `${selectedProfile.first_name} ${selectedProfile.last_name}`
        );
      }}
      className="w-12 h-12 rounded-full flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md hover:shadow-lg"
      title="Send Inquiry"
    >
      <Mail className="w-5 h-5" />
    </button>
    
    <button
      onClick={() => {
        openShareModal(
          selectedProfile.id,
          `${selectedProfile.first_name} ${selectedProfile.last_name}`,
          selectedProfile.job_title
        );
      }}
      className="w-12 h-12 rounded-full flex items-center justify-center bg-purple-600 text-white hover:bg-purple-700 transition-all shadow-md hover:shadow-lg"
      title="Share"
    >
      <Share2 className="w-5 h-5" />
    </button>
  </div>
</div>

{/* Mobile Action Buttons */}
<div className="sm:hidden flex gap-2 mb-6 pb-6 border-b">
  <button
    onClick={() => window.open(`tel:${selectedProfile.mobile_number}`)}
    className="flex-1 h-12 rounded-lg flex items-center justify-center bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-md"
    title="Call"
  >
    <Phone className="w-5 h-5" />
  </button>
  
  {selectedProfile.whatsapp_number && (
    <button
      onClick={() => window.open(`https://wa.me/${selectedProfile.whatsapp_number.replace(/[^0-9]/g, '')}`)}
      className="flex-1 h-12 rounded-lg flex items-center justify-center bg-green-500 text-white hover:bg-green-600 transition-all shadow-md"
      title="WhatsApp"
    >
      <MessageSquare className="w-5 h-5" />
    </button>
  )}
  
  <button
    onClick={() => {
      openInquiryModal(
        selectedProfile.id,
        selectedProfile.email,
        `${selectedProfile.first_name} ${selectedProfile.last_name}`
      );
    }}
    className="flex-1 h-12 rounded-lg flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md"
    title="Send Inquiry"
  >
    <Mail className="w-5 h-5" />
  </button>
  
  <button
    onClick={() => {
      openShareModal(
        selectedProfile.id,
        `${selectedProfile.first_name} ${selectedProfile.last_name}`,
        selectedProfile.job_title
      );
    }}
    className="flex-1 h-12 rounded-lg flex items-center justify-center bg-purple-600 text-white hover:bg-purple-700 transition-all shadow-md"
    title="Share"
  >
    <Share2 className="w-5 h-5" />
  </button>
</div>
{/* Contact Information */}
<div className="mb-6">
  <h3 className="text-base sm:text-lg font-bold mb-3 text-gray-900">Contact</h3>
  
  {selectedProfile?.last_modified && (
    <div className="mb-4 p-3 bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg border border-teal-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-teal-600" />
          <span className="text-sm font-medium text-gray-700">
            Last Updated:
          </span>
        </div>
        <span className="text-sm font-bold text-teal-700">
          {new Date(selectedProfile.last_modified).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })}
        </span>
      </div>
      
      {/* Optional: Show profile type if consultant managed */}
      {selectedProfile?.isConsultantManaged && selectedProfile?.managedBy && (
        <div className="mt-2 pt-2 border-t border-teal-200">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-purple-600" />
            <span className="text-xs text-gray-600">
              Profile managed by: 
              <span className="font-semibold text-purple-700 ml-1">
                {selectedProfile.managedBy.name}
                {selectedProfile.managedBy.company && (
                  <> • {selectedProfile.managedBy.company}</>
                )}
              </span>
            </span>
          </div>
        </div>
      )}
    </div>
  )}

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
    {selectedProfile?.national_id && (
      <div className="flex items-center gap-2 p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200">
        <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500">National ID</p>
          <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">
            {selectedProfile.national_id}
          </p>
        </div>
      </div>
    )}

    <div className="flex items-center gap-2 p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200">
      <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500">Phone</p>
        
          <a href={`tel:${selectedProfile?.mobile_number}`}
          className="text-xs sm:text-sm font-medium hover:underline text-gray-900 truncate block"
        >
          {selectedProfile?.mobile_number || '—'}
        </a>
      </div>
    </div>

    {selectedProfile?.whatsapp_number && (
      <div className="flex items-center gap-2 p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200">
        <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500">WhatsApp</p>
          
            <a href={`https://wa.me/${selectedProfile.whatsapp_number.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs sm:text-sm font-medium hover:text-green-600 text-gray-900 truncate block"
          >
            {selectedProfile.whatsapp_number}
          </a>
        </div>
      </div>
    )}

    <div className="flex items-center gap-2 p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200">
      <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500">Email</p>
        
          <a href={`mailto:${selectedProfile?.email}`}
          className="text-xs sm:text-sm font-medium hover:underline text-gray-900 truncate block"
        >
          {selectedProfile?.email || '—'}
        </a>
      </div>
    </div>

    {selectedProfile?.cv_path && (
      <div className="flex items-center gap-2 p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200">
        <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500">Resume</p>
          
            <a href={`${import.meta.env.VITE_BACKEND_URL}/uploads/${selectedProfile.cv_path.split(/[/\\]/).pop()}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs sm:text-sm font-medium flex items-center gap-1 hover:underline text-teal-600"
          >
            <Download className="w-3 h-3" />
            Download
          </a>
        </div>
      </div>
    )}

    {/* Supplier Managed Box - Only show if NOT already shown in the info bar above */}
    {selectedProfile?.isConsultantManaged && selectedProfile?.managedBy && !selectedProfile?.last_modified && (
      <div className="flex items-center gap-2 p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200">
        <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500">Supplier Managed</p>
          <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">
            {selectedProfile.managedBy.name}
            {selectedProfile.managedBy.company && (
              <span className="text-black-600"> • {selectedProfile.managedBy.company}</span>
            )}
          </p>
        </div>
      </div>
    )}
  </div>
</div>
            {/* Certificates */}
            {selectedProfile.certificates && selectedProfile.certificates.length > 0 && (
              <div>
                <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-gray-900">
                  <Award className="w-5 h-5 text-teal-600" />
                  Certifications ({selectedProfile.certificates.length})
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {selectedProfile.certificates.map((cert, index) => (
                    <a
                      key={index}
                      href={`${import.meta.env.VITE_BACKEND_URL}/uploads/${cert.split(/[/\\]/).pop()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 rounded-lg hover:shadow-md transition-all bg-gray-50 border border-gray-200"
                    >
                      <Award className="w-4 h-4 text-teal-600 flex-shrink-0" />
                      <span className="text-xs font-medium text-gray-900 truncate">Cert {index + 1}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Main Search Dashboard
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Sidebar */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity lg:hidden ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      />
    

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Search Filters */}
<div className="bg-white rounded-xl shadow-md mb-8 border border-teal-600">
  <div className="lg:hidden">
    <button
      onClick={() => setFiltersExpanded(!filtersExpanded)}
      className="w-full p-4 flex items-center justify-between"
    >
      <div className="flex items-center gap-2">
        <Filter className="w-5 h-5 text-teal-600" />
        <span className="font-semibold text-gray-900">Search & Filters</span>
      </div>
      <div className={`transform transition-transform ${filtersExpanded ? 'rotate-180' : ''}`}>
        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </button>
  </div>

  {/* Filters Content */}
  <div className={`${filtersExpanded ? 'block' : 'hidden'} lg:block p-4 sm:p-6`}>
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-4">
      {/* Universal Search - First Filter */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search everything..."
          value={universalSearchQuery}
          onChange={(e) => setUniversalSearchQuery(e.target.value)}
          onKeyPress={handleUniversalSearchKeyPress}
          className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg outline-none transition-all border-teal-600 focus:ring-2 focus:ring-teal-500"
          title="Search across all professionals, equipment, names, emails, phones, locations"
        />
      </div>

      {/* Job Title Filter */}
      <div className="relative">
        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Job title or skill..."
          value={searchFilters.jobTitle}
          onChange={(e) => setSearchFilters({ ...searchFilters, jobTitle: e.target.value })}
          onKeyPress={handleKeyPress}
          className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg outline-none transition-all border-teal-600 focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {/* Location Filter */}
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Filter by location..."
          value={searchFilters.location}
          onChange={(e) => setSearchFilters({ ...searchFilters, location: e.target.value })}
          onKeyPress={handleKeyPress}
          className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg outline-none transition-all border-teal-600 focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {/* Availability Filter */}
      <select
        value={searchFilters.availabilityStatus}
        onChange={(e) =>
          setSearchFilters({ ...searchFilters, availabilityStatus: e.target.value })
        }
        className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg outline-none transition-all border-teal-600 focus:ring-2 focus:ring-teal-500"
      >
        <option value="">All Availability</option>
        <option value="available">Available Now</option>
        <option value="busy">Currently Busy</option>
      </select>
    </div>

    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
      <button
        onClick={handleUniversalSearch}
        disabled={!universalSearchQuery.trim()}
        className="flex-1 flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg font-medium text-sm sm:text-base text-white transition-colors disabled:opacity-50 bg-purple-600 hover:bg-purple-700"
        title="Search across everything"
      >
        <Search className="w-4 h-4 sm:w-5 sm:h-5" />
        Search All
      </button>

      <button
        onClick={handleSearch}
        disabled={loading}
        className="flex-1 flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg font-medium text-sm sm:text-base text-white transition-colors disabled:opacity-50 bg-teal-600 hover:bg-teal-700"
      >
        <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
        {loading ? 'Filtering...' : 'Filter Manpower'}
      </button>

      <button
        onClick={clearFilters}
        className="px-4 sm:px-6 py-2.5 sm:py-3 border rounded-lg font-medium text-sm sm:text-base transition-colors border-teal-600 text-gray-900 hover:bg-gray-100"
      >
        <X className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>
    </div>
  </div>
</div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            Showing {manpowerList.length} Professionals
          </h2>
          
          {new URLSearchParams(window.location.search).get('profile') && (
            <button
              onClick={() => {
                window.history.pushState({}, '', '/manpower-finder');
                fetchManpower();
              }}
              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors flex items-center gap-2 text-sm"
            >
              <Users className="w-4 h-4" />
              View All Professionals
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Results Grid */}
        {manpowerList.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border-2 border-dashed p-12 text-center border-teal-600">
            <Users className="w-16 h-16 mx-auto mb-4 text-teal-600" />
            <h3 className="text-xl font-semibold mb-2 text-gray-900">
              No professionals found
            </h3>
            <p className="text-gray-600">
              {searchFilters.jobTitle || searchFilters.location || searchFilters.availabilityStatus
                ? 'Try adjusting your filters or search terms'
                : 'No professionals are currently listed'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {manpowerList.map((profile) => (
  <div
    key={profile.id}
    className="flex flex-col items-center"
  >
    {/* Profile Photo - Circular - Clickable */}
    <div 
      className="relative mb-3 cursor-pointer group"
      onClick={() => handleViewProfile(profile.id)}
    >
<div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 border-4 border-teal-600 shadow-lg group-hover:border-teal-500 group-hover:shadow-xl transition-all">
        {profile.profile_photo ? (
          <img
            src={profile.profile_photo}
            alt={`${profile.first_name} ${profile.last_name}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-400 to-teal-600">
<User className="w-10 h-10 text-white opacity-50" />
          </div>
        )}
      </div>
      
      {/* Availability Badge on Photo */}
      <div className="absolute bottom-0 right-0">
        {profile.availability_status === 'available' ? (
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-green-500 text-white border-2 border-white shadow-md">
            <CheckCircle className="w-3 h-3" />
          </span>
        ) : (
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-yellow-500 text-white border-2 border-white shadow-md">
            <Clock className="w-3 h-3" />
          </span>
        )}
      </div>
    </div>

    {/* Name and Job Title */}
    <div className="text-center w-full">
      <h3 className="text-sm font-bold text-gray-900 truncate">
        {profile.first_name} {profile.last_name} | {profile.job_title}
      </h3>
    </div>
  </div>
))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManpowerFinder;