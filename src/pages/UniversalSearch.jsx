import React, { useState, useEffect } from 'react';
import { 
  Search, Users, Package, MapPin, User, Briefcase, Phone, Mail, 
  Home, ArrowRight, TrendingUp, Filter, X, DollarSign, CheckCircle, 
  Clock, Eye, MessageSquare, FileText, Building2, Share2, Copy, Link2, Check, 
  CreditCard, ArrowLeft, MessageCircle, Calendar
} from 'lucide-react';

const UniversalSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [manpowerResults, setManpowerResults] = useState([]);
  const [equipmentResults, setEquipmentResults] = useState([]);
  const [jobResults, setJobResults] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'manpower', 'equipment', 'consultant', 'jobs'
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [showImageViewer, setShowImageViewer] = useState(false);
const [viewerImages, setViewerImages] = useState([]);
const [currentViewerIndex, setCurrentViewerIndex] = useState(0);

  // Equipment profile modal state
const [profileModal, setProfileModal] = useState({ 
  open: false, 
  userId: null, 
  data: null, 
  loading: false, 
  equipment: null,
  allEquipment: [] 
});

// Manpower profile modal state
const [manpowerProfileModal, setManpowerProfileModal] = useState({
  open: false,
  profileId: null,
  data: null,
  loading: false
});

const [viewAllEquipmentModal, setViewAllEquipmentModal] = useState({
  open: false,
  equipment: [],
  ownerId: null,
  ownerName: null
});

// Manpower inquiry modal state
const [manpowerInquiryModal, setManpowerInquiryModal] = useState({ 
  open: false, 
  manpowerId: null, 
  professionalEmail: null, 
  professionalName: null 
});

const [manpowerInquiryForm, setManpowerInquiryForm] = useState({
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: ''
});

// Inquiry modal state for equipment
const [inquiryModal, setInquiryModal] = useState({ 
  open: false, 
  equipmentId: null, 
  ownerEmail: null, 
  equipmentName: null 
});

const [inquiryForm, setInquiryForm] = useState({
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: ''
});

// Share modal state
const [shareModal, setShareModal] = useState({
  open: false,
  type: null, // 'manpower' or 'equipment'
  profileId: null,
  profileName: null,
  title: null
});

const [copySuccess, setCopySuccess] = useState(false);

  const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`;

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get('q') || urlParams.get('search');
    
    if (query) {
      setSearchQuery(query);
      performSearch(query);
    } else {
      // Load trending searches or categories
      loadTrendingSearches();
    }
  }, []);

  const loadTrendingSearches = async () => {
    try {
      const response = await fetch(`${API_BASE}/manpower-search/categories`);
      const data = await response.json();
      if (data.success) {
        // Get top 8 categories as trending
        const trending = data.categories.slice(0, 8).map(cat => cat.name);
        setSuggestions(trending);
      }
    } catch (error) {
      console.error('Error loading trending searches:', error);
    }
  };

  const performSearch = async (query) => {
  if (!query.trim()) return;

  setLoading(true);
  setSearched(true);
  setShowSuggestions(false);

  try {
    console.log('🔍 Performing universal search for:', query.trim());
    
    // NEW: Use universal search endpoint - searches ALL fields
    const response = await fetch(`${API_BASE}/universal-search?query=${encodeURIComponent(query.trim())}`);
    const data = await response.json();

    console.log('📊 Universal search response:', data);

    if (data.success) {
      setManpowerResults(data.manpower || []);
      setEquipmentResults(data.equipment || []);
      setJobResults(data.jobs || []); 
      console.log('✅ Search complete:', {
        manpower: data.manpower?.length || 0,
        equipment: data.equipment?.length || 0,
        jobs: data.jobs?.length || 0, 
        total: data.totalResults || 0
      });
    } else {
      console.log('⚠️ No results found');
      setManpowerResults([]);
      setEquipmentResults([]);
      setJobResults([]);
    }
  } catch (error) {
    console.error('❌ Universal search error:', error);
    setManpowerResults([]);
    setEquipmentResults([]);
    setJobResults([]); 
  } finally {
    setLoading(false);
  }
};

  const handleSearch = () => {
    performSearch(searchQuery);
    window.history.pushState({}, '', `?search=${encodeURIComponent(searchQuery)}`);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion);
    performSearch(suggestion);
    window.history.pushState({}, '', `?search=${encodeURIComponent(suggestion)}`);
  };

  // Fetch owner profile for equipment
const fetchOwnerProfile = async (userId, equipmentItem) => {
  try {
    setProfileModal(prev => ({ 
      ...prev, 
      loading: true, 
      open: true, 
      equipment: equipmentItem
    }));
    
    const response = await fetch(`${API_BASE}/equipment-search/owner-profile/${userId}`);
    const data = await response.json();

    if (data.success) {
      // Filter all equipment by this owner from equipmentResults
      const allOwnerEquipment = equipmentResults.filter(eq => eq.user_id === userId);
      
      setProfileModal({
        open: true,
        userId: userId,
        data: {
          ...data.data,
          user_id: userId  // ✅ Make sure user_id is set
        },
        loading: false,
        equipment: equipmentItem,
        allEquipment: allOwnerEquipment
      });
    }
  } catch (error) {
    console.error('Profile fetch error:', error);
    setProfileModal({ 
      open: false, 
      userId: null, 
      data: null, 
      loading: false, 
      equipment: null 
    });
  }
};


const fetchAllOwnerEquipment = (userId, ownerName) => {
  try {
    console.log('🔍 Filtering equipment for user_id:', userId);
    console.log('👤 Owner name:', ownerName);
    
    // Filter equipment from existing equipmentResults state
    const ownerEquipment = equipmentResults.filter(eq => eq.user_id === userId);
    
    console.log(`✅ Found ${ownerEquipment.length} equipment items for this owner`);
    
    setViewAllEquipmentModal({
      open: true,
      equipment: ownerEquipment,
      ownerId: userId,
      ownerName: ownerName
    });
  } catch (error) {
    console.error('Error filtering owner equipment:', error);
  }
};

const fetchManpowerProfile = async (manpowerId) => {
  try {
    console.log('👤 Opening manpower profile:', manpowerId);
    
    setManpowerProfileModal(prev => ({ 
      ...prev, 
      loading: true, 
      open: true
    }));
    
    const response = await fetch(`${API_BASE}/manpower-search/details/${manpowerId}`);
    const data = await response.json();

    if (data.success) {
      console.log('✅ Manpower profile loaded:', data.profile);
      console.log('📄 Certificates:', data.profile.certificates);
      
      setManpowerProfileModal({
        open: true,
        profileId: manpowerId,
        data: data.profile,
        loading: false
      });
    } else {
      setManpowerProfileModal({ 
        open: false, 
        profileId: null, 
        data: null, 
        loading: false
      });
    }
  } catch (error) {
    console.error('Manpower profile fetch error:', error);
    setManpowerProfileModal({ 
      open: false, 
      profileId: null, 
      data: null, 
      loading: false
    });
  }
};

const closeManpowerProfileModal = () => {
  setManpowerProfileModal({ 
    open: false, 
    profileId: null, 
    data: null, 
    loading: false 
  });
};

const openManpowerInquiryModal = (manpowerId, professionalEmail, professionalName) => {
  setManpowerInquiryModal({ 
    open: true, 
    manpowerId, 
    professionalEmail, 
    professionalName 
  });
  setManpowerInquiryForm({ 
    name: '', 
    email: '', 
    phone: '', 
    subject: '', 
    message: '' 
  });
};

const closeManpowerInquiryModal = () => {
  setManpowerInquiryModal({ 
    open: false, 
    manpowerId: null, 
    professionalEmail: null, 
    professionalName: null 
  });
  setManpowerInquiryForm({ 
    name: '', 
    email: '', 
    phone: '', 
    subject: '', 
    message: '' 
  });
};

const handleSendManpowerInquiry = async (e) => {
  e.preventDefault();
  
  try {
    const response = await fetch(`${API_BASE}/inquiry/manpower`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        manpowerId: manpowerInquiryModal.manpowerId,
        ...manpowerInquiryForm
      })
    });

    const data = await response.json();
    
    if (data.success) {
      alert('✅ ' + data.message);
      closeManpowerInquiryModal();
      closeManpowerProfileModal();
    } else {
      alert('❌ ' + (data.message || 'Failed to send inquiry'));
    }
  } catch (error) {
    console.error('Inquiry error:', error);
    alert('❌ Error sending inquiry. Please try again.');
  }
};

const closeProfileModal = () => {
  setProfileModal({ 
    open: false, 
    userId: null, 
    data: null, 
    loading: false, 
    equipment: null,
    allEquipment: []
  });
};

const openInquiryModal = (equipmentId, ownerEmail, equipmentName) => {
  setInquiryModal({ open: true, equipmentId, ownerEmail, equipmentName });
  setInquiryForm({ name: '', email: '', phone: '', subject: '', message: '' });
};

const closeInquiryModal = () => {
  setInquiryModal({ open: false, equipmentId: null, ownerEmail: null, equipmentName: null });
  setInquiryForm({ name: '', email: '', phone: '', subject: '', message: '' });
};

const handleSendInquiry = async (e) => {
  e.preventDefault();
  
  try {
    const response = await fetch(`${API_BASE}/inquiry/equipment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        equipmentId: inquiryModal.equipmentId,
        ...inquiryForm
      })
    });

    const data = await response.json();
    
    if (data.success) {
      alert('✅ ' + data.message);
      closeInquiryModal();
      closeProfileModal();
    } else {
      alert('❌ ' + (data.message || 'Failed to send inquiry'));
    }
  } catch (error) {
    console.error('Inquiry error:', error);
    alert('❌ Error sending inquiry. Please try again.');
  }
};

// Share functions
const openShareModal = (type, profileId, profileName, title) => {
  setShareModal({ open: true, type, profileId, profileName, title });
  setCopySuccess(false);
};

const closeShareModal = () => {
  setShareModal({ open: false, type: null, profileId: null, profileName: null, title: null });
  setCopySuccess(false);
};

const handleCopyLink = () => {
  const path = shareModal.type === 'manpower' ? 'manpower-finder' : 'equipment';
  const param = shareModal.type === 'manpower' ? 'profile' : 'equipment';
  const profileUrl = `${window.location.origin}/${path}?${param}=${shareModal.profileId}`;
  
  navigator.clipboard.writeText(profileUrl).then(() => {
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
    alert('Failed to copy link. Please try again.');
  });
};

const handleShareWhatsApp = () => {
  const path = shareModal.type === 'manpower' ? 'manpower-finder' : 'equipment';
  const param = shareModal.type === 'manpower' ? 'profile' : 'equipment';
  const profileUrl = `${window.location.origin}/${path}?${param}=${shareModal.profileId}`;
  const message = `Check out ${shareModal.profileName} on Find-Hire.Co!\n\n${shareModal.title}\n\n${profileUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
};

const handleShareEmail = () => {
  const path = shareModal.type === 'manpower' ? 'manpower-finder' : 'equipment';
  const param = shareModal.type === 'manpower' ? 'profile' : 'equipment';
  const profileUrl = `${window.location.origin}/${path}?${param}=${shareModal.profileId}`;
  const subject = `Check out ${shareModal.profileName} on Find-Hire.Co`;
  const body = `I found this ${shareModal.type === 'manpower' ? 'professional' : 'equipment'} on Find-Hire.Co:\n\nName: ${shareModal.profileName}\n${shareModal.type === 'manpower' ? 'Role' : 'Type'}: ${shareModal.title}\n\nView Profile: ${profileUrl}`;
  window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

  const totalResults = manpowerResults.length + equipmentResults.length + jobResults.length;

  const filteredManpower = activeTab === 'all' || activeTab === 'manpower' 
    ? manpowerResults 
    : [];
  const filteredEquipment = activeTab === 'all' || activeTab === 'equipment' 
    ? equipmentResults 
    : [];
  const filteredJobs = activeTab === 'all' || activeTab === 'jobs'  // ✅ ADD THIS
  ? jobResults 
  : [];


  return (
    <div className="min-h-screen bg-gray-100">
    
{/* Profile Full Screen Page */}
      {profileModal.open && (
        <div className="fixed inset-0 bg-gradient-to-br from-gray-50 to-gray-100 z-50 overflow-y-auto">
          <div className="min-h-screen">
            {profileModal.loading ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading profile...</p>
              </div>
            ) : profileModal.data ? (
              <>
                {/* Top Navigation Bar - Back and Home */}
                <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
                  <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <button
                      onClick={closeProfileModal}
                      className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
                    >
                      <X className="w-5 h-5" />
                      <span>Back</span>
                    </button>
                    
                    <button
                      onClick={() => window.location.href = '/'}
                      className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
                    >
                      <Home className="w-5 h-5" />
                      <span>Home</span>
                    </button>
                  </div>
                </div>

               {/* Main Content - Centered A4-like container */}
<div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
  <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 md:p-8">
    {/* Profile Header Section */}
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
      {/* Left: Profile Photo and Info */}
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-teal-600 overflow-hidden bg-white shadow-lg flex-shrink-0">
          {profileModal.data.profile_photo ? (
            <img
              src={profileModal.data.profile_photo}
              alt={profileModal.data.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-teal-600">
              <User className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1 sm:mb-2 truncate">
            {profileModal.data.name}
          </h2>
          
          {profileModal.data.company_name && (
            <div className="flex items-center gap-2 text-teal-600 mb-2 sm:mb-3">
              <Building2 className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
              <span className="font-medium text-sm sm:text-base md:text-lg truncate">
                {profileModal.data.company_name}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Right: Action Buttons */}
      <div className="flex gap-2 sm:gap-3 flex-shrink-0 justify-center sm:justify-start">
        <button
          onClick={() => window.open(`tel:${profileModal.data.mobile_number}`)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
          title="Call"
        >
          <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
        
        {profileModal.data.whatsapp_number && (
          <button
            onClick={() => window.open(`https://wa.me/${profileModal.data.whatsapp_number.replace(/[^0-9]/g, '')}`)}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-green-500 text-white hover:bg-green-600 transition-all shadow-lg hover:shadow-xl active:scale-95"
            title="WhatsApp"
          >
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
        
        <button
          onClick={() => {
            openInquiryModal(
              profileModal.equipment?.id,
              profileModal.data.email,
              profileModal.equipment?.equipmentName
            );
          }}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
          title="Send Inquiry"
        >
          <Mail className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
        
        <button
          onClick={() => {
            openShareModal(
              profileModal.equipment?.id,
              profileModal.equipment?.equipmentName,
              profileModal.equipment?.equipmentType
            );
          }}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-purple-600 text-white hover:bg-purple-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
          title="Share"
        >
          <Share2 className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      </div>
    </div>

    {/* Equipment Card */}
    {profileModal.equipment && (
      <div className="mb-4 sm:mb-6 bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border-2 border-teal-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4">
          {/* Left side - Image and details */}
          <div className="flex items-start gap-3 flex-1 min-w-0 w-full sm:w-auto">
            <div className="relative group flex-shrink-0">
              {profileModal.equipment.equipmentImages?.[0] ? (
                <>
                  <img 
                    src={profileModal.equipment.equipmentImages[0]} 
                    alt={profileModal.equipment.equipmentName}
                    className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg shadow-md cursor-pointer"
                    onClick={() => {
                      setViewerImages(profileModal.equipment.equipmentImages);
                      setCurrentViewerIndex(0);
                      setShowImageViewer(true);
                    }}
                  />
                  <button
                    onClick={() => {
                      setViewerImages(profileModal.equipment.equipmentImages);
                      setCurrentViewerIndex(0);
                      setShowImageViewer(true);
                    }}
                    className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center rounded-lg transition-all"
                    title="View images"
                  >
                    <Eye className="w-5 h-5 sm:w-6 sm:h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                  {profileModal.equipment.equipmentImages.length > 1 && (
                    <div className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white px-1.5 py-0.5 rounded text-xs font-semibold">
                      {profileModal.equipment.equipmentImages.length}
                    </div>
                  )}
                </>
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg bg-gray-200">
                  <Package className="w-8 h-8 sm:w-10 sm:h-10 text-teal-600" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-600 mb-1">📋 You're inquiring about:</p>
              <h3 className="text-base sm:text-lg font-bold mb-1 text-gray-900 truncate">
                {profileModal.equipment.equipmentName}
              </h3>
              <p className="text-xs sm:text-sm font-medium mb-1 sm:mb-2 text-teal-600 truncate">
                {profileModal.equipment.equipmentType}
              </p>
              {profileModal.equipment.description && (
                                <p className="text-xs text-gray-600">
                                  {profileModal.equipment.description}
                                </p>
                              )}
            </div>
          </div>

          {/* Right side - Count and View All */}
          <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 flex-shrink-0 w-full sm:w-auto justify-between sm:justify-start">
            <div className="text-left sm:text-right">
              <p className="text-xs text-gray-500 mb-1">Total Listed</p>
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600" />
                <p className="text-2xl sm:text-3xl font-bold text-teal-600">
                  {profileModal.data.equipment_count || 0}
                </p>
              </div>
            </div>
            
            <button
  onClick={() => {
    console.log('🔍 Fetching equipment for user_id:', profileModal.data.user_id);
    console.log('👤 Owner name:', profileModal.data.name);
    fetchAllOwnerEquipment(
      profileModal.data.user_id,
      profileModal.data.name
    );
  }}
  className="text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-all whitespace-nowrap"
>
  View All →
</button>
          </div>
        </div>
      </div>
    )}

    {/* Contact Section Title */}
    <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Contact</h3>

{/* Last Updated Info Bar */}
{profileModal.data?.updated_at && (
  <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border border-indigo-200">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Calendar className="w-5 h-5 text-indigo-600" />
        <span className="text-sm font-medium text-gray-700">
          Profile Last Updated:
        </span>
      </div>
      <span className="text-sm font-bold text-indigo-700">
        {new Date(profileModal.data.updated_at).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })}
      </span>
    </div>
  </div>
)}

    {/* Contact Information */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
      {profileModal.data.national_id && (
        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600 flex-shrink-0">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500">National ID</p>
              <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
                {profileModal.data.national_id}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600 flex-shrink-0">
            <Phone className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500">Phone</p>
            <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
              {profileModal.data.mobile_number}
            </p>
          </div>
        </div>
      </div>

      {profileModal.data.whatsapp_number && (
        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-500 flex-shrink-0">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500">WhatsApp</p>
              <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
                {profileModal.data.whatsapp_number}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600 flex-shrink-0">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500">Email</p>
            <p className="font-semibold text-xs sm:text-sm text-gray-900 break-all">
              {profileModal.data.email}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-3 sm:p-4 sm:col-span-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600 flex-shrink-0">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500">Location</p>
            <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
              {profileModal.data.location}
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* Equipment Documents */}
    {profileModal.equipment?.equipmentDocuments && profileModal.equipment.equipmentDocuments.length > 0 && (
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-5 h-5 text-teal-600 flex-shrink-0" />
          <span className="text-sm sm:text-base font-bold text-gray-700">
            Documents ({profileModal.equipment.equipmentDocuments.length})
          </span>
        </div>
        <div className="flex gap-2 sm:gap-3 flex-wrap">
          {profileModal.equipment.equipmentDocuments.map((doc, idx) => (
            <button
              key={idx}
              onClick={() => window.open(doc, '_blank')}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-white border-2 border-teal-300 rounded-lg text-xs sm:text-sm font-medium hover:bg-teal-50 hover:border-teal-500 transition-all shadow-sm hover:shadow-md active:scale-95"
            >
              <FileText className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span className="text-gray-700">Doc {idx + 1}</span>
            </button>
          ))}
        </div>
      </div>
    )}
  </div>
</div>
              </>
            ) : (
              <div className="p-12 text-center">
                <p className="text-gray-600">Profile not found</p>
              </div>
            )}
          </div>
        </div>
      )}

{/* Inquiry Modal */}
{inquiryModal.open && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg max-w-md w-full shadow-2xl">
      <div className="px-5 py-3 border-b border-teal-600">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Send Inquiry</h2>
            <p className="text-xs text-gray-600 mt-0.5">
              {inquiryModal.equipmentName}
            </p>
          </div>
          <button
            onClick={closeInquiryModal}
            className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSendInquiry} className="p-5 space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={inquiryForm.name}
            onChange={(e) => setInquiryForm({...inquiryForm, name: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Your Email *
          </label>
          <input
            type="email"
            required
            value={inquiryForm.email}
            onChange={(e) => setInquiryForm({...inquiryForm, email: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="john@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Phone Number
          </label>
          <input
            type="tel"
            value={inquiryForm.phone}
            onChange={(e) => setInquiryForm({...inquiryForm, phone: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="+1234567890"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Subject
          </label>
          <input
            type="text"
            value={inquiryForm.subject}
            onChange={(e) => setInquiryForm({...inquiryForm, subject: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="Rental inquiry"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Message *
          </label>
          <textarea
            required
            value={inquiryForm.message}
            onChange={(e) => setInquiryForm({...inquiryForm, message: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none resize-none focus:ring-2 focus:ring-teal-500"
            rows="3"
            placeholder="I'm interested in renting this equipment..."
          />
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={closeInquiryModal}
            className="flex-1 px-4 py-2 text-sm border border-teal-600 rounded-lg font-medium transition-colors text-gray-900 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 text-sm rounded-lg font-medium transition-colors text-white bg-teal-600 hover:bg-teal-700"
          >
            Send Inquiry
          </button>
        </div>
      </form>
    </div>
  </div>
)}


{/* Manpower Profile Full Screen */}
{manpowerProfileModal.open && (
  <div className="fixed inset-0 bg-gradient-to-br from-gray-50 to-gray-100 z-50 overflow-y-auto">
    <div className="min-h-screen">
      {manpowerProfileModal.loading ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      ) : manpowerProfileModal.data ? (
        <>
          {/* Top Navigation Bar - Back and Home */}
          <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <button
                onClick={closeManpowerProfileModal}
                className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
              >
                <X className="w-5 h-5" />
                <span>Back</span>
              </button>
              
              <button
                onClick={() => window.location.href = '/'}
                className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
              >
                <Home className="w-5 h-5" />
                <span>Home</span>
              </button>
            </div>
          </div>

          {/* Main Content - Centered Container */}
<div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
  <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 md:p-8">
    {/* Profile Header Section */}
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
      {/* Left: Profile Photo and Info */}
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-teal-600 overflow-hidden bg-white shadow-lg flex-shrink-0">
          {manpowerProfileModal.data.profile_photo ? (
            <img
              src={manpowerProfileModal.data.profile_photo}
              alt={`${manpowerProfileModal.data.first_name} ${manpowerProfileModal.data.last_name}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-teal-600">
              <User className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1 sm:mb-2 truncate">
            {manpowerProfileModal.data.first_name} {manpowerProfileModal.data.last_name}
          </h2>
          <p className="text-base sm:text-lg md:text-xl font-semibold text-teal-600 mb-2 sm:mb-3">
            {manpowerProfileModal.data.job_title}
          </p>
        </div>
      </div>

      {/* Right: Action Buttons */}
      <div className="flex gap-2 sm:gap-3 flex-shrink-0 justify-center sm:justify-start">
        <button
          onClick={() => window.open(`tel:${manpowerProfileModal.data.mobile_number}`)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
          title="Call"
        >
          <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
        
        {manpowerProfileModal.data.whatsapp_number && (
          <button
            onClick={() => window.open(`https://wa.me/${manpowerProfileModal.data.whatsapp_number.replace(/[^0-9]/g, '')}`)}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-green-500 text-white hover:bg-green-600 transition-all shadow-lg hover:shadow-xl active:scale-95"
            title="WhatsApp"
          >
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
        
        <button
          onClick={() => {
            openManpowerInquiryModal(
              manpowerProfileModal.data.id,
              manpowerProfileModal.data.email,
              `${manpowerProfileModal.data.first_name} ${manpowerProfileModal.data.last_name}`
            );
          }}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
          title="Send Inquiry"
        >
          <Mail className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
        
        <button
          onClick={() => {
            openShareModal(
              'manpower',
              manpowerProfileModal.data.id,
              `${manpowerProfileModal.data.first_name} ${manpowerProfileModal.data.last_name}`,
              manpowerProfileModal.data.job_title
            );
          }}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-purple-600 text-white hover:bg-purple-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
          title="Share"
        >
          <Share2 className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      </div>
    </div>

    {/* Profile Info Banner */}
    <div className="mb-4 sm:mb-6 bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border-2 border-teal-200">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-teal-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-600">Location</p>
            <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">{manpowerProfileModal.data.location}</p>
          </div>
        </div>
        {manpowerProfileModal.data.rate && (
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-teal-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-600">Rate</p>
              <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">{manpowerProfileModal.data.rate}</p>
            </div>
          </div>
        )}
      </div>
      
      <div>
        {manpowerProfileModal.data.availability_status === 'available' ? (
          <div className="flex items-center gap-2 px-3 py-2 bg-green-100 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <span className="font-semibold text-sm sm:text-base text-green-700">Available Now</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-3 py-2 bg-orange-100 rounded-lg">
            <Clock className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <span className="font-semibold text-sm sm:text-base text-orange-700">Currently Busy</span>
          </div>
        )}
      </div>
    </div>

    {/* Profile Description */}
    {manpowerProfileModal.data.profile_description && (
      <div className="mb-4 sm:mb-6 bg-gray-50 rounded-lg p-3 sm:p-4">
        <p className="text-sm font-semibold text-gray-700 mb-2">About</p>
        <p className="text-sm text-gray-600 leading-relaxed">
          {manpowerProfileModal.data.profile_description}
        </p>
      </div>
    )}

    {/* Contact Section Title */}
    <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Contact</h3>

{/* Last Updated Info Bar */}
{manpowerProfileModal.data?.last_modified && (
  <div className="mb-4 p-3 sm:p-4 bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg border border-teal-200">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600" />
        <span className="text-sm font-medium text-gray-700">
          Last Updated:
        </span>
      </div>
      <span className="text-sm font-bold text-teal-700">
        {new Date(manpowerProfileModal.data.last_modified).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })}
      </span>
    </div>
    
    {manpowerProfileModal.data?.isConsultantManaged && manpowerProfileModal.data?.managedBy && (
      <div className="mt-2 pt-2 border-t border-teal-200">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-purple-600" />
          <span className="text-xs text-gray-600">
            Profile managed by: 
            <span className="font-semibold text-purple-700 ml-1">
              {manpowerProfileModal.data.managedBy.name}
              {manpowerProfileModal.data.managedBy.company && (
                <> • {manpowerProfileModal.data.managedBy.company}</>
              )}
            </span>
          </span>
        </div>
      </div>
    )}
  </div>
)}
    {/* Contact Information */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
      {manpowerProfileModal.data.national_id && (
        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600 flex-shrink-0">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500">National ID</p>
              <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
                {manpowerProfileModal.data.national_id}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600 flex-shrink-0">
            <Phone className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500">Mobile Number</p>
            <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
              {manpowerProfileModal.data.mobile_number}
            </p>
          </div>
        </div>
      </div>

      {manpowerProfileModal.data.whatsapp_number && (
        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-500 flex-shrink-0">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500">WhatsApp</p>
              <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
                {manpowerProfileModal.data.whatsapp_number}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600 flex-shrink-0">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500">Email</p>
            <p className="font-semibold text-xs sm:text-sm text-gray-900 break-all">
              {manpowerProfileModal.data.email}
            </p>
          </div>
        </div>
      </div>

      {manpowerProfileModal.data.cv_path && (
        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600 flex-shrink-0">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500">Resume/CV</p>
              <a 
                href={`${import.meta.env.VITE_BACKEND_URL}/uploads/${manpowerProfileModal.data.cv_path.split(/[/\\]/).pop()}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs sm:text-sm font-semibold text-teal-600 hover:underline break-words"
              >
                View/Download
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Supplier Managed Box */}
      {manpowerProfileModal.data?.isConsultantManaged && manpowerProfileModal.data?.managedBy && (
        <div className="bg-gray-50 rounded-lg p-3 sm:p-4 sm:col-span-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600 flex-shrink-0">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500">Supplier Managed</p>
              <p className="text-sm font-semibold text-gray-900">
                <span className="block sm:inline truncate">{manpowerProfileModal.data.managedBy.name}</span>
                {manpowerProfileModal.data.managedBy.company && (
                  <span className="block sm:inline text-gray-900">
                    <span className="hidden sm:inline"> • </span>
                    <span className="truncate">{manpowerProfileModal.data.managedBy.company}</span>
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>

    {/* Certificates Section */}
    {(() => {
      const certs = manpowerProfileModal.data.certificates;
      
      if (certs && Array.isArray(certs) && certs.length > 0) {
        return (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-teal-600 flex-shrink-0" />
              <span className="text-sm sm:text-base font-bold text-gray-700">
                Certifications & Documents ({certs.length})
              </span>
            </div>
            <div className="flex gap-2 sm:gap-3 flex-wrap">
              {certs.map((cert, idx) => {
                const fileName = cert.split(/[/\\]/).pop();
                const fileUrl = `${import.meta.env.VITE_BACKEND_URL}/uploads/${fileName}`;

                return (
                  <button
                    key={idx}
                    onClick={() => window.open(fileUrl, '_blank')}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-white border-2 border-teal-300 rounded-lg text-xs sm:text-sm font-medium hover:bg-teal-50 hover:border-teal-500 transition-all shadow-sm hover:shadow-md active:scale-95"
                    title={`Click to view certificate: ${fileName}`}
                  >
                    <FileText className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    <span className="text-gray-700">Certificate {idx + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }
      return null;
    })()}
  </div>
</div>
        </>
      ) : (
        <div className="p-12 text-center">
          <p className="text-gray-600">Profile not found</p>
        </div>
      )}
    </div>
  </div>
)}

{/* Manpower Inquiry Modal */}
{manpowerInquiryModal.open && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg max-w-md w-full shadow-2xl">
      <div className="px-5 py-3 border-b border-teal-600">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Send Inquiry</h2>
            <p className="text-xs text-gray-600 mt-0.5">
              To: {manpowerInquiryModal.professionalName}
            </p>
          </div>
          <button
            onClick={closeManpowerInquiryModal}
            className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSendManpowerInquiry} className="p-5 space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={manpowerInquiryForm.name}
            onChange={(e) => setManpowerInquiryForm({...manpowerInquiryForm, name: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Your Email *
          </label>
          <input
            type="email"
            required
            value={manpowerInquiryForm.email}
            onChange={(e) => setManpowerInquiryForm({...manpowerInquiryForm, email: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="john@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Phone Number
          </label>
          <input
            type="tel"
            value={manpowerInquiryForm.phone}
            onChange={(e) => setManpowerInquiryForm({...manpowerInquiryForm, phone: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="+1234567890"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Subject
          </label>
          <input
            type="text"
            value={manpowerInquiryForm.subject}
            onChange={(e) => setManpowerInquiryForm({...manpowerInquiryForm, subject: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
            placeholder="Job inquiry"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-900">
            Message *
          </label>
          <textarea
            required
            value={manpowerInquiryForm.message}
            onChange={(e) => setManpowerInquiryForm({...manpowerInquiryForm, message: e.target.value})}
            className="w-full px-3 py-2 text-sm border border-teal-600 rounded-lg outline-none resize-none focus:ring-2 focus:ring-teal-500"
            rows="3"
            placeholder="I'm interested in hiring you for..."
          />
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={closeManpowerInquiryModal}
            className="flex-1 px-4 py-2 text-sm border border-teal-600 rounded-lg font-medium transition-colors text-gray-900 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 text-sm rounded-lg font-medium transition-colors text-white bg-teal-600 hover:bg-teal-700"
          >
            Send Inquiry
          </button>
        </div>
      </form>
    </div>
  </div>
)}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-teal-600">
            <div className="flex gap-3 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(e.target.value.length === 0 && suggestions.length > 0);
                  }}
                  onFocus={() => setShowSuggestions(searchQuery.length === 0 && suggestions.length > 0)}
                  onKeyPress={handleKeyPress}
                  placeholder="Search for professionals or equipment..."
                  className="w-full pl-10 pr-4 py-3 border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500 text-gray-900"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={loading || !searchQuery.trim()}
                className="px-6 py-3 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>

            {/* Trending/Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-teal-600" />
                  <span className="text-sm font-medium text-gray-700">Trending Searches</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="px-4 py-2 bg-teal-50 text-teal-700 rounded-full text-sm font-medium hover:bg-teal-100 transition-colors border border-teal-200"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Results Summary */}
          {searched && !loading && (
            <div className="mt-4 bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Found {totalResults} result{totalResults !== 1 ? 's' : ''} for "{searchQuery}"
                  </h3>
                  <p className="text-sm text-gray-600">
                    {manpowerResults.length} professional{manpowerResults.length !== 1 ? 's' : ''} • {equipmentResults.length} equipment item{equipmentResults.length !== 1 ? 's' : ''}
                  </p>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      activeTab === 'all'
                        ? 'bg-teal-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All ({totalResults})
                  </button>
                  <button
                    onClick={() => setActiveTab('manpower')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      activeTab === 'manpower'
                        ? 'bg-teal-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Users className="w-4 h-4 inline mr-1" />
                    Manpower ({manpowerResults.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('equipment')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      activeTab === 'equipment'
                        ? 'bg-teal-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Package className="w-4 h-4 inline mr-1" />
                    Equipment ({equipmentResults.length})
                  </button>
                  <button
  onClick={() => setActiveTab('jobs')}
  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
    activeTab === 'jobs'
      ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
  }`}
>
  <Briefcase className="w-4 h-4 inline mr-1" />
  Jobs ({jobResults.length})
</button>
                </div>
              </div>
            </div>
          )}
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Searching across all categories...</p>
          </div>
        )}

        {searched && !loading && (
          <div className="space-y-8">
           
       {/* Manpower Results */}
{filteredManpower.length > 0 && (
  <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border border-teal-600">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0">
          <Users className="w-6 h-6 text-teal-600" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            Manpower Profiles
          </h2>
          <p className="text-sm text-gray-600">
            {manpowerResults.length} professional{manpowerResults.length !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>
      {manpowerResults.length > 6 && (
        <button
          onClick={() => window.location.href = `/manpower-finder?search=${encodeURIComponent(searchQuery)}`}
          className="flex items-center gap-2 px-4 py-2 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors font-medium text-sm sm:text-base"
        >
          View All <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
      {filteredManpower.slice(0, 6).map((profile) => (
        <div 
          key={profile.id} 
          className="flex flex-col items-center"
        >
          {/* Circular Profile Photo - Clickable */}
          <div 
            className="relative mb-3 cursor-pointer"
            onClick={() => {
              console.log('📘 Profile clicked for:', profile.first_name, profile.last_name);
              fetchManpowerProfile(profile.id);
            }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full overflow-hidden ring-4 ring-teal-600 bg-gray-200 shadow-lg hover:ring-teal-700 transition-all">              
              {profile.profile_photo ? (
                <img 
                  src={profile.profile_photo} 
                  alt={profile.first_name} 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-teal-600">
                  <User className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-white" />
                </div>
              )}
            </div>
            
            {/* Availability Badge */}
            <div className="absolute bottom-0 right-0">
              {profile.availability_status === 'available' ? (
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-green-500 border-2 border-white flex items-center justify-center shadow-lg">
                  <CheckCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
              ) : (
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-orange-500 border-2 border-white flex items-center justify-center shadow-lg">
                  <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
              )}
            </div>
          </div>

          {/* Profile Info */}
          <div className="text-center w-full px-2">
            <h3 className="font-bold text-sm sm:text-base text-gray-900 truncate mb-1">
              {profile.first_name} {profile.last_name}
            </h3>
            <p className="text-xs sm:text-sm text-teal-600 font-medium truncate mb-2">
              {profile.job_title}
            </p>
            
            {/* Location */}
            <div className="flex items-center justify-center gap-1 text-xs text-gray-600 mb-1">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{profile.location}</span>
            </div>
            
            {/* Rate */}
            {profile.rate && (
              <div className="flex items-center justify-center gap-1 text-xs text-gray-600">
                <DollarSign className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{profile.rate}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
)}

{/* Equipment Results */}
{filteredEquipment.length > 0 && (
  <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border border-teal-600">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0">
          <Package className="w-6 h-6 text-teal-600" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            Equipment for Hire
          </h2>
          <p className="text-sm text-gray-600">
            {equipmentResults.length} equipment item{equipmentResults.length !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>
      {equipmentResults.length > 6 && (
        <button
          onClick={() => window.location.href = `/equipment?search=${encodeURIComponent(searchQuery)}`}
          className="flex items-center gap-2 px-4 py-2 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors font-medium text-sm sm:text-base"
        >
          View All <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
      {filteredEquipment.slice(0, 6).map((item) => (
        <div 
          key={item.id} 
          className="flex flex-col items-center"
        >
         {/* Circular Equipment Photo - Clickable */}
<div 
  className="relative mb-3 cursor-pointer"
  onClick={() => fetchOwnerProfile(item.user_id, item)}
>
  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full overflow-hidden ring-4 ring-teal-600 bg-gray-200 shadow-lg hover:ring-teal-700 transition-all">
    {item.equipmentImages?.[0] ? (
      <img 
        src={item.equipmentImages[0]} 
        alt={item.equipmentName} 
        className="w-full h-full object-cover" 
      />
    ) : (
      <div className="w-full h-full flex items-center justify-center bg-teal-600">
        <Package className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-white" />
      </div>
    )}
  </div>
  
  {/* Availability Badge */}
  {item.availability === 'available' && (
    <div className="absolute bottom-0 right-0">
      <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-green-500 border-2 border-white flex items-center justify-center shadow-lg">
        <CheckCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
      </div>
    </div>
  )}
</div>

          {/* Equipment Info */}
          <div className="text-center w-full px-2">
            <h3 className="font-bold text-sm sm:text-base text-gray-900 truncate mb-1">
              {item.equipmentName}
            </h3>
            <p className="text-xs sm:text-sm text-teal-600 font-medium truncate mb-2">
              {item.equipmentType}
            </p>
            
            {/* Location */}
            <div className="flex items-center justify-center gap-1 text-xs text-gray-600">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{item.location}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

{/* ✅ ADD THIS ENTIRE SECTION AFTER EQUIPMENT RESULTS */}
{/* Jobs Results */}
{filteredJobs.length > 0 && (
  <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border border-orange-500">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
          <Briefcase className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            Job Openings
          </h2>
          <p className="text-sm text-gray-600">
            {jobResults.length} job{jobResults.length !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>
      {jobResults.length > 6 && (
        <button
          onClick={() => window.location.href = `/jobs?search=${encodeURIComponent(searchQuery)}`}
          className="flex items-center gap-2 px-4 py-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors font-medium text-sm sm:text-base"
        >
          View All <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>

    <div className="space-y-4">
      {filteredJobs.slice(0, 6).map((job) => (
        <div
          key={job.id}
          className="bg-white rounded-xl p-4 sm:p-6 border-2 border-gray-200 hover:border-orange-500 cursor-pointer transition-all"
          onClick={() => window.location.href = `/jobs/${job.id}`}
        >
          <div className="flex items-start gap-4">
            {/* Company Logo */}
            {job.company_logo && (
              <img
                src={job.company_logo}
                alt={job.company_name}
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg object-cover border border-gray-200 flex-shrink-0"
              />
            )}

            {/* Job Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 hover:text-orange-600 transition-colors mb-1">
                    {job.job_title}
                  </h3>
                  <p className="text-gray-700 font-medium">{job.company_name}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0 ml-2 ${
                  job.status === 'open' 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {job.status}
                </span>
              </div>

              {/* Job Meta */}
              <div className="flex flex-wrap gap-3 mb-3 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  {job.location}
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4 flex-shrink-0" />
                  {job.job_type}
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4 flex-shrink-0" />
                  {job.experience_level}
                </span>
                {job.salary_range && (
                  <span className="flex items-center gap-1 font-semibold text-orange-600">
                    <DollarSign className="w-4 h-4 flex-shrink-0" />
                    {job.salary_range}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  {new Date(job.posted_date).toLocaleDateString()}
                </span>
              </div>

              {/* Description */}
              <p className="text-gray-600 line-clamp-2 mb-3 text-sm sm:text-base">
                {job.description}
              </p>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.href = `/jobs/${job.id}`;
                  }}
                  className="px-4 sm:px-6 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all shadow-md text-sm sm:text-base"
                >
                  View Details
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const url = `${window.location.origin}/jobs/${job.id}`;
                    navigator.clipboard.writeText(url);
                    alert('Job link copied!');
                  }}
                  className="px-3 sm:px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-2 text-sm sm:text-base"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

            {/* No Results */}
            {manpowerResults.length === 0 && equipmentResults.length === 0 && jobResults.length === 0 && (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-teal-600">
                <Search className="w-20 h-20 mx-auto mb-4 text-gray-300" />
                <h3 className="text-2xl font-bold mb-2 text-gray-900">No Results Found</h3>
                <p className="text-gray-600 mb-6">
                  We couldn't find anything matching "{searchQuery}"
                </p>
                <div className="space-y-3">
                  <p className="text-sm font-medium text-gray-700">Try searching for:</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {['Electrician', 'Crane', 'Welder', 'Excavator', 'Plumber', 'Carpenter', 'Forklift', 'Engineer'].map(term => (
                      <button
                        key={term}
                        onClick={() => handleSuggestionClick(term)}
                        className="px-4 py-2 bg-teal-100 text-teal-700 rounded-full text-sm font-medium hover:bg-teal-200 transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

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
      {/* View All Equipment Modal */}
{viewAllEquipmentModal.open && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
    <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl my-8">
      <div className="sticky top-0 bg-white border-b px-6 py-4 border-gray-200 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Package className="w-6 h-6 text-teal-600" />
              All Equipment by {viewAllEquipmentModal.ownerName}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {viewAllEquipmentModal.equipment.length} equipment items listed
            </p>
          </div>
          <button
            onClick={() => setViewAllEquipmentModal({ open: false, equipment: [], ownerId: null, ownerName: null })}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="p-6">
        {viewAllEquipmentModal.equipment.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-600">No equipment found for this owner.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {viewAllEquipmentModal.equipment.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-lg border-2 border-gray-200 hover:border-teal-500 transition-all overflow-hidden shadow-sm hover:shadow-md"
              >
                {/* Equipment Image */}
                <div className="relative h-48 bg-gray-100">
                  {item.equipmentImages && item.equipmentImages.length > 0 ? (
                    <img
                      src={item.equipmentImages[0]}
                      alt={item.equipmentName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-16 h-16 text-teal-600" />
                    </div>
                  )}
                  
                  {/* Availability Badge */}
                  <div className="absolute top-3 right-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold shadow-lg ${
                        item.availability === 'available'
                          ? 'bg-green-500 text-white'
                          : 'bg-yellow-500 text-white'
                      }`}
                    >
                      {item.availability === 'available' ? 'Available' : 'On Hire'}
                    </span>
                  </div>

                  {/* Image Count Badge */}
                  {item.equipmentImages && item.equipmentImages.length > 1 && (
                    <div className="absolute top-3 left-3 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs font-medium">
                      {item.equipmentImages.length} photos
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="text-lg font-bold mb-1 truncate text-gray-900">
                    {item.equipmentName}
                  </h3>
                  <p className="text-sm font-medium mb-3 text-teal-600 truncate">
                    {item.equipmentType}
                  </p>

                  {item.description && (
  <p className="text-sm mb-3 text-gray-600">
    {item.description}
  </p>
)}

                  {item.location && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                      <MapPin className="w-4 h-4 flex-shrink-0 text-teal-600" />
                      <span className="truncate">{item.location}</span>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setViewAllEquipmentModal({ open: false, equipment: [], ownerId: null, ownerName: null });
                      fetchOwnerProfile(item.user_id, item);
                    }}
                    className="w-full px-4 py-2.5 rounded-lg text-sm font-semibold transition-all bg-gradient-to-r from-teal-600 to-teal-700 text-white hover:from-teal-700 hover:to-teal-800 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
)}

{/* Image Viewer Modal */}
{showImageViewer && viewerImages.length > 0 && (
  <div 
    className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
    onClick={() => setShowImageViewer(false)}
  >
    <div 
      className="relative w-full h-full flex items-center justify-center"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Close Button */}
      <button
        onClick={() => setShowImageViewer(false)}
        className="absolute top-4 right-4 bg-black bg-opacity-60 text-white rounded-full p-3 hover:bg-opacity-80 transition z-10"
      >
        <X className="w-6 h-6" />
      </button>
      
      {/* Image Counter */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-60 text-white px-4 py-2 rounded-lg z-10">
        <span className="font-semibold">{currentViewerIndex + 1} / {viewerImages.length}</span>
      </div>

      {/* Main Image */}
      <img
        src={viewerImages[currentViewerIndex]}
        alt={`View ${currentViewerIndex + 1}`}
        className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
      />

      {/* Navigation Arrows */}
      {viewerImages.length > 1 && (
        <>
          <button
            onClick={() => setCurrentViewerIndex(prev => 
              prev === 0 ? viewerImages.length - 1 : prev - 1
            )}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-60 text-white rounded-full p-3 hover:bg-opacity-80 transition"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={() => setCurrentViewerIndex(prev => 
              prev === viewerImages.length - 1 ? 0 : prev + 1
            )}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-60 text-white rounded-full p-3 hover:bg-opacity-80 transition"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Thumbnail Strip */}
      {viewerImages.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-black bg-opacity-60 p-3 rounded-lg max-w-[90vw] overflow-x-auto">
          {viewerImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentViewerIndex(idx)}
              className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                currentViewerIndex === idx ? 'border-white scale-110' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  </div>
)}
    </div>
  );
};


export default UniversalSearch;
