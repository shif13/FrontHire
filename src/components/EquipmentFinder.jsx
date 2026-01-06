import React, { useState, useEffect } from 'react';
import { 
  Search, MapPin, Package, Phone, User, Filter, X, Menu, Home, Briefcase, 
  Mail, Building2, MessageCircle, Share2, Link2, Copy, Check, FileText, 
  MessageSquare, CreditCard, ArrowLeft, Eye, Calendar
} from 'lucide-react';
const EquipmentFinder = () => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [showImageViewer, setShowImageViewer] = useState(false);
const [viewerImages, setViewerImages] = useState([]);
const [currentViewerIndex, setCurrentViewerIndex] = useState(0);

  const [universalSearchQuery, setUniversalSearchQuery] = useState('');
  const [profileModal, setProfileModal] = useState({ 
    open: false, 
    userId: null, 
    data: null, 
    loading: false, 
    equipment: null
  });

  const [shareModal, setShareModal] = useState({
  open: false,
  equipmentId: null,
  equipmentName: null,
  equipmentType: null
});

const [copySuccess, setCopySuccess] = useState(false);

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

  const [viewAllEquipmentModal, setViewAllEquipmentModal] = useState({
  open: false,
  equipment: []
});

  const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`;

  useEffect(() => {
    fetchEquipment();
  }, []);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      
      // Check if URL has equipment ID parameter BEFORE fetching
      const urlParams = new URLSearchParams(window.location.search);
      const equipmentId = urlParams.get('equipment');
      
      const response = await fetch(`${API_BASE}/equipment-search/search`);
      const data = await response.json();

      console.log('✅ Full API Response:', data);
      
      if (data.success) {
        const equipmentWithIndex = (data.data || []).map(eq => ({
          ...eq,
          currentImageIndex: 0
        }));
        
        if (equipmentId) {
          console.log('🔍 Filtering for equipment ID:', equipmentId);
          const specificEquipment = equipmentWithIndex.find(eq => eq.id.toString() === equipmentId);
          
          if (specificEquipment) {
            console.log('✅ Found specific equipment:', specificEquipment.equipmentName);
            setEquipment([specificEquipment]);
            
            setTimeout(() => {
              fetchOwnerProfile(specificEquipment.user_id, specificEquipment);
            }, 500);
          } else {
            console.log('⚠️ Equipment ID not found, showing all');
            setEquipment(equipmentWithIndex);
          }
        } else {
          console.log('📋 No equipment ID in URL, showing all');
          setEquipment(equipmentWithIndex);
        }
      } else {
        setError(data.msg || 'Failed to load equipment');
      }

    } catch (error) {
      console.error('Fetch error:', error);
      setError('Error loading equipment');
    } finally {
      setLoading(false);
    }
  };

  const handleUniversalSearch = async () => {
    if (!universalSearchQuery.trim()) return;

    setLoading(true);
    setError('');

    try {
      console.log('🔍 Universal search from EquipmentFinder:', universalSearchQuery.trim());
      
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/universal-search?query=${encodeURIComponent(universalSearchQuery.trim())}`
      );
      const data = await response.json();

      console.log('📊 Universal search results:', data);

      if (data.success) {
        // Show only equipment results on this page
        const equipmentWithIndex = (data.equipment || []).map(eq => ({
          ...eq,
          currentImageIndex: 0
        }));
        
        setEquipment(equipmentWithIndex);
        
        if (equipmentWithIndex.length === 0) {
          setError(`No equipment found matching "${universalSearchQuery}". Try the Manpower page for professional results.`);
        } else {
          setError(''); // Clear any previous errors
        }
      } else {
        setEquipment([]);
        setError('No results found');
      }
    } catch (error) {
      console.error('❌ Universal search error:', error);
      setError('Error searching. Please try again.');
      setEquipment([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUniversalSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleUniversalSearch();
    }
  };

  const fetchOwnerProfile = async (userId, equipmentItem) => {
    try {
       console.log('👤 Opening profile for user:', userId);
    console.log('📦 Equipment Item:', equipmentItem);
    console.log('📄 Equipment Documents:', equipmentItem?.equipmentDocuments);
    console.log('🔍 Documents Length:', equipmentItem?.equipmentDocuments?.length);
    
      setProfileModal(prev => ({ 
        ...prev, 
        loading: true, 
        open: true, 
        equipment: equipmentItem
      }));
      
      const response = await fetch(`${API_BASE}/equipment-search/owner-profile/${userId}`);
      const data = await response.json();

      if (data.success) {
         const allOwnerEquipment = equipment.filter(eq => eq.user_id === userId);
        setProfileModal({
          open: true,
          userId: userId,
          data: data.data,
          loading: false,
          equipment: equipmentItem,
          allEquipment: allOwnerEquipment 
        });
      } else {
        setError('Failed to load owner profile');
        setProfileModal({ 
          open: false, 
          userId: null, 
          data: null, 
          loading: false, 
          equipment: null 
        });
      }
    } catch (error) {
      console.error('Profile fetch error:', error);
      setError('Error loading owner profile');
      setProfileModal({ 
        open: false, 
        userId: null, 
        data: null, 
        loading: false, 
        equipment: null 
      });
    }
  };

  const closeProfileModal = () => {
    setProfileModal({ open: false, userId: null, data: null, loading: false, equipment: null });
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

  // Open Share Modal
const openShareModal = (equipmentId, equipmentName, equipmentType) => {
  setShareModal({ 
    open: true, 
    equipmentId, 
    equipmentName, 
    equipmentType 
  });
  setCopySuccess(false);
};

// Close Share Modal
const closeShareModal = () => {
  setShareModal({ 
    open: false, 
    equipmentId: null, 
    equipmentName: null, 
    equipmentType: null 
  });
  setCopySuccess(false);
};

// Copy Link to Clipboard
const handleCopyLink = () => {
  const equipmentUrl = `${window.location.origin}/equipment?equipment=${shareModal.equipmentId}`;
  
  navigator.clipboard.writeText(equipmentUrl).then(() => {
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
    alert('Failed to copy link. Please try again.');
  });
};

// Share via WhatsApp
const handleShareWhatsApp = () => {
  const equipmentUrl = `${window.location.origin}/equipment?equipment=${shareModal.equipmentId}`;
  const message = `Check out this equipment on Find-Hire.Co!\n\n${shareModal.equipmentName}\n${shareModal.equipmentType}\n\n${equipmentUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
};

// Share via Email
const handleShareEmail = () => {
  const equipmentUrl = `${window.location.origin}/equipment?equipment=${shareModal.equipmentId}`;
  const subject = `Check out ${shareModal.equipmentName} on Find-Hire.Co`;
  const body = `I found this equipment on Find-Hire.Co:\n\nEquipment: ${shareModal.equipmentName}\nType: ${shareModal.equipmentType}\n\nView Equipment: ${equipmentUrl}`;
  window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
  
  const handleSearch = async () => {
    console.log('Filter value:', availabilityFilter);
    try {
      setLoading(true);
      setError('');

      const params = new URLSearchParams();
      if (searchTerm.trim()) params.append('search', searchTerm.trim());
      if (locationFilter.trim()) params.append('location', locationFilter.trim());
      if (availabilityFilter && availabilityFilter !== 'all') {
        params.append('availability', availabilityFilter);
      }

      console.log('🔎 Equipment Search:', {
        search: searchTerm.trim() || 'none',
        location: locationFilter.trim() || 'none',
        availability: availabilityFilter
      });

      const response = await fetch(`${API_BASE}/equipment-search/search?${params.toString()}`);
      const data = await response.json();

      console.log('📊 Search Response:', data);

      if (data.success) {
        setEquipment((data.data || []).map(eq => ({
          ...eq,
          currentImageIndex: 0
        })));
        if (data.data.length === 0) {
          setError('No equipment found matching your criteria');
        }
      } else {
        setError(data.msg || 'Search failed');
        setEquipment([]);
      }

    } catch (error) {
      console.error('❌ Search error:', error);
      setError('Error searching equipment');
      setEquipment([]);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setLocationFilter('');
    setAvailabilityFilter('all');
    setUniversalSearchQuery('');
    setError('');
    fetchEquipment();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  if (loading && equipment.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading equipment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Sidebar */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity lg:hidden ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      />
      
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-2xl z-50 transform transition-transform duration-300 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600">
                <Package className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-lg text-gray-900">Menu</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="text-gray-600 hover:text-gray-900">
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => window.location.href = '/'}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors text-left"
            >
              <Home className="w-5 h-5 text-teal-600" />
              <span className="text-gray-900">Home</span>
            </button>
            
            <button
              onClick={() => window.location.href = '/equipment'}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left bg-teal-600"
            >
              <Package className="w-5 h-5 text-white" />
              <span className="text-white font-medium">Equipment for Hire</span>
            </button>
            
            <button
              onClick={() => window.location.href = '/manpower-finder'}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors text-left"
            >
              <Briefcase className="w-5 h-5 text-teal-600" />
              <span className="text-gray-900">Find Manpower</span>
            </button>
          </nav>
        </div>
      </div>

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
<div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
<div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">                    {/* Profile Header Section */}
<div className="flex flex-col lg:flex-row items-start justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">                      {/* Left: Profile Photo and Info */}
<div className="flex items-center gap-3 sm:gap-6 w-full lg:w-auto">                        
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
<h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2 truncate">                            {profileModal.data.name}
                          </h2>
                          
                          {profileModal.data.company_name && (
<div className="flex items-center gap-2 text-teal-600 mb-2 sm:mb-3">                              
 <Building2 className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
<span className="font-medium text-sm sm:text-base lg:text-lg truncate">{profileModal.data.company_name}</span>                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Action Buttons */}
<div className="flex gap-2 sm:gap-3 flex-shrink-0 w-full lg:w-auto justify-center lg:justify-end">                        <button
                          onClick={() => window.open(`tel:${profileModal.data.mobile_number}`)}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-lg hover:shadow-xl"
                          title="Call"
                        >
                          <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
                        </button>
                        
                        {profileModal.data.whatsapp_number && (
                          <button
                            onClick={() => window.open(`https://wa.me/${profileModal.data.whatsapp_number.replace(/[^0-9]/g, '')}`)}
                            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-green-500 text-white hover:bg-green-600 transition-all shadow-lg hover:shadow-xl"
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
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl"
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
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-purple-600 text-white hover:bg-purple-700 transition-all shadow-lg hover:shadow-xl"
                          title="Share"
                        >
                          <Share2 className="w-5 h-5 sm:w-6 sm:h-6" />
                        </button>
                      </div>
                    </div>

                    {/* Equipment Card */}
                    {profileModal.equipment && (
<div className="mb-4 sm:mb-6 bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border-2 border-teal-200">
  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4"><div className="flex items-start gap-3 flex-1 min-w-0 w-full">                            <div className="relative group flex-shrink-0">
                              {profileModal.equipment.equipmentImages?.[0] ? (
                                <>
                                  <img 
                                    src={profileModal.equipment.equipmentImages[0]} 
                                    alt={profileModal.equipment.equipmentName}
className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg shadow-md cursor-pointer"                                    onClick={() => {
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
<Eye className="w-5 h-5 sm:w-6 sm:h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />                                  </button>
                                  {profileModal.equipment.equipmentImages.length > 1 && (
                                    <div className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white px-1.5 py-0.5 rounded text-xs font-semibold">
                                      {profileModal.equipment.equipmentImages.length}
                                    </div>
                                  )}
                                </>
                              ) : (
 <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg bg-gray-200"><Package className="w-8 h-8 sm:w-10 sm:h-10 text-teal-600" />                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-600 mb-1">📋 You're inquiring about:</p>
<h3 className="text-base sm:text-lg font-bold mb-1 text-gray-900 truncate">                                {profileModal.equipment.equipmentName}
                              </h3>
                              <p className="text-sm font-medium mb-2 text-teal-600 truncate">
                                {profileModal.equipment.equipmentType}
                              </p>
                              {profileModal.equipment.description && (
                                <p className="text-xs text-gray-600">
                                  {profileModal.equipment.description}
                                </p>
                              )}
                            </div>
                          </div>

<div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 w-full sm:w-auto flex-shrink-0 border-t sm:border-t-0 sm:border-l border-teal-300 pt-3 sm:pt-0 sm:pl-3"><div className="text-left sm:text-right">                              <p className="text-xs text-gray-500 mb-1">Total Listed</p>
                              <div className="flex items-center gap-2">
                                <Package className="w-5 h-5 text-teal-600" />
                                <p className="text-3xl font-bold text-teal-600">
                                  {profileModal.data.equipment_count || 0}
                                </p>
                              </div>
                            </div>
                            
                            <button
                              onClick={() => {
                                setViewAllEquipmentModal({
                                  open: true,
                                  equipment: profileModal.allEquipment
                                });
                              }}
                              className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-all"
                            >
                              View All →
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Contact Section Title */}
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">Contact</h3>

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
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      {profileModal.data.national_id && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600">
                              <CreditCard className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-500">National ID</p>
                              <p className="font-semibold text-gray-900 truncate">
                                {profileModal.data.national_id}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600">
                            <Phone className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-500">Phone</p>
                            <p className="font-semibold text-gray-900 truncate">
                              {profileModal.data.mobile_number}
                            </p>
                          </div>
                        </div>
                      </div>

                      {profileModal.data.whatsapp_number && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-500">
                              <MessageCircle className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-500">WhatsApp</p>
                              <p className="font-semibold text-gray-900 truncate">
                                {profileModal.data.whatsapp_number}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600">
                            <Mail className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-500">Email</p>
                            <p className="font-semibold text-gray-900 truncate">
                              {profileModal.data.email}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4 md:col-span-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-600">
                            <MapPin className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-500">Location</p>
                            <p className="font-semibold text-gray-900 truncate">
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
                          <FileText className="w-5 h-5 text-teal-600" />
                          <span className="text-base font-bold text-gray-700">
                            Documents ({profileModal.equipment.equipmentDocuments.length})
                          </span>
                        </div>
                        <div className="flex gap-3 flex-wrap">
                          {profileModal.equipment.equipmentDocuments.map((doc, idx) => (
                            <button
                              key={idx}
                              onClick={() => window.open(doc, '_blank')}
                              className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-teal-300 rounded-lg text-sm font-medium hover:bg-teal-50 hover:border-teal-500 transition-all shadow-sm hover:shadow-md"
                            >
                              <FileText className="w-4 h-4 text-teal-600" />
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

      {/* Share Modal */}
{shareModal.open && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-teal-600" />
            Share Equipment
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
        {/* Equipment Preview */}
        <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg p-4 mb-6 border border-teal-200">
          <h3 className="font-bold text-gray-900 mb-1">{shareModal.equipmentName}</h3>
          <p className="text-sm text-teal-600 font-medium">{shareModal.equipmentType}</p>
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
            <span className="font-medium">💡 Tip:</span> Anyone with the link can view this equipment
          </p>
        </div>
      </div>
    </div>
  </div>
)}

{/* View All Equipment Modal */}
{viewAllEquipmentModal.open && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
    <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl my-8">
      <div className="sticky top-0 bg-white border-b px-6 py-4 border-gray-200 z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-teal-600" />
            All Equipment ({viewAllEquipmentModal.equipment.length})
          </h2>
          <button
            onClick={() => setViewAllEquipmentModal({ open: false, equipment: [] })}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {viewAllEquipmentModal.equipment.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-lg border-2 border-gray-200 hover:border-teal-500 transition-all overflow-hidden"
            >
              {/* Equipment Image */}
              <div className="relative h-32 bg-gray-100">
                {item.equipmentImages && item.equipmentImages.length > 0 ? (
                  <img
                    src={item.equipmentImages[0]}
                    alt={item.equipmentName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
<Package className="w-8 h-8 text-teal-600" />
                  </div>
                )}
                
                {/* Availability Badge */}
                <div className="absolute top-2 right-2">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${
                      item.availability === 'available'
                        ? 'bg-green-500 text-white'
                        : 'bg-yellow-500 text-white'
                    }`}
                  >
                    {item.availability === 'available' ? 'Available' : 'On Hire'}
                  </span>
                </div>
              </div>

              <div className="p-3">
                <h3 className="text-sm font-bold mb-1 truncate text-gray-900">
                  {item.equipmentName}
                </h3>
                <p className="text-xs font-medium mb-2 text-teal-600 truncate">
                  {item.equipmentType}
                </p>

                {item.description && (
                  <p className="text-xs mb-2 line-clamp-2 text-gray-600">
                    {item.description}
                  </p>
                )}

                {item.location && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-600 mb-3">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </div>
                )}

                <button
                  onClick={() => {
                    setViewAllEquipmentModal({ open: false, equipment: [] });
                    fetchOwnerProfile(item.user_id, item);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors bg-teal-600 text-white hover:bg-teal-700"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
)}
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
       {/* Search Section */}
<div className="bg-white rounded-xl shadow-sm mb-6 border border-gray-200">
  {/* Mobile: Collapsed Header */}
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
  <div className={`${filtersExpanded ? 'block' : 'hidden'} lg:block p-4`}>
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-3">
      {/* Universal Search - First Filter */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
        <input
          type="text"
          value={universalSearchQuery}
          onChange={(e) => setUniversalSearchQuery(e.target.value)}
          onKeyPress={handleUniversalSearchKeyPress}
          placeholder="Search everything..."
          className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg outline-none transition-all border-teal-600 focus:ring-2 focus:ring-teal-500"
          title="Search across all equipment, professionals, names, emails, phones, locations"
        />
      </div>

      {/* Equipment Name/Type Filter */}
      <div className="relative">
        <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Equipment name or type..."
          className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg outline-none transition-all border-teal-600 focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {/* Location Filter */}
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
        <input
          type="text"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Filter by location..."
          className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg outline-none transition-all border-teal-600 focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {/* Availability Filter */}
      <select
        value={availabilityFilter}
        onChange={(e) => setAvailabilityFilter(e.target.value)}
        className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base border rounded-lg outline-none transition-all border-teal-600 focus:ring-2 focus:ring-teal-500"
      >
        <option value="all">All Availabilities</option>
        <option value="available">Available</option>
        <option value="on-hire">On Hire</option>
      </select>
    </div>

    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
      <button
        onClick={handleUniversalSearch}
        disabled={!universalSearchQuery.trim() || loading}
        className="flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base text-white rounded-lg font-medium transition-all shadow-md hover:shadow-lg disabled:opacity-50 bg-purple-600 hover:bg-purple-700"
        title="Search everything (shows equipment only on this page)"
      >
        <Search className="w-4 h-4 sm:w-5 sm:h-5" />
        {loading && universalSearchQuery.trim() ? 'Searching...' : 'Search All'}
      </button>

      <button
        onClick={handleSearch}
        disabled={loading}
        className="flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base text-white rounded-lg font-medium transition-all shadow-md hover:shadow-lg disabled:opacity-50 bg-teal-600 hover:bg-teal-700"
      >
        <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
        {loading && !universalSearchQuery.trim() ? 'Filtering...' : 'Filter Equipment'}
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
        {/* Results */}
        <div className="flex items-center justify-between mb-6">
  <h2 className="text-xl font-bold text-gray-900">
    Showing {equipment.length} Equipment
  </h2>
  
  {new URLSearchParams(window.location.search).get('equipment') && (
    <button
      onClick={() => {
        window.history.pushState({}, '', '/equipment');
        fetchEquipment();
      }}
      className="group flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg transition-all font-medium shadow-md hover:shadow-lg hover:from-teal-700 hover:to-teal-800 transform hover:-translate-y-0.5"
    >
      <Package className="w-4 h-4 group-hover:rotate-12 transition-transform" />
      <span>View All Equipment</span>
    </button>
  )}
</div>
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {equipment.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border-2 border-dashed p-12 text-center border-teal-600">
            <Package className="w-16 h-16 mx-auto mb-4 text-teal-600" />
            <h3 className="text-xl font-semibold mb-2 text-gray-900">No Equipment Found</h3>
            <p className="mb-6 text-gray-900">
              {searchTerm || locationFilter || availabilityFilter !== 'all'
                ? 'Try adjusting your filters or search terms'
                : 'No equipment is currently listed'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {equipment.map((item) => (
              <div key={item.id} className="flex flex-col items-center">
               
                {/* Circular Equipment Card */}
                <div 
  className="relative group cursor-pointer"
  onClick={() => fetchOwnerProfile(item.user_id, item)}
>
  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gray-200 hover:border-teal-500 transition-all shadow-lg hover:shadow-xl bg-white">
    {item.equipmentImages && Array.isArray(item.equipmentImages) && item.equipmentImages.length > 0 ? (
      <img
        src={item.equipmentImages[item.currentImageIndex || 0]}
        alt={item.equipmentName}
        className="w-full h-full object-cover"
      />
    ) : (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
<Package className="w-8 h-8 text-teal-600" />
      </div>
    )}
  </div>
  
  {/* Availability Badge */}
  <div className="absolute -top-1 -right-1">
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold shadow-md ${
      item.availability === 'available'
        ? 'bg-green-500 text-white'
        : 'bg-yellow-500 text-white'
    }`}>
      {item.availability === 'available' ? '✓' : '⏱'}
    </span>
  </div>

  {/* Image Counter */}
  {item.equipmentImages && item.equipmentImages.length > 1 && (
    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-black bg-opacity-80 text-white px-2 py-0.5 rounded-full text-xs font-medium">
      {(item.currentImageIndex || 0) + 1}/{item.equipmentImages.length}
    </div>
  )}

  {/* Navigation Arrows - Show on Hover */}
  {item.equipmentImages && item.equipmentImages.length > 1 && (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation();
          const newIndex = (item.currentImageIndex || 0) === 0
            ? item.equipmentImages.length - 1
            : (item.currentImageIndex || 0) - 1;
          setEquipment(prev => prev.map(eq =>
            eq.id === item.id ? { ...eq, currentImageIndex: newIndex } : eq
          ));
        }}
        className="absolute left-0 top-1/2 -translate-y-1/2 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={(e) => {
          e.stopPropagation();
          const newIndex = (item.currentImageIndex || 0) === item.equipmentImages.length - 1
            ? 0
            : (item.currentImageIndex || 0) + 1;
          setEquipment(prev => prev.map(eq =>
            eq.id === item.id ? { ...eq, currentImageIndex: newIndex } : eq
          ));
        }}
        className="absolute right-0 top-1/2 -translate-y-1/2 bg-black bg-opacity-70 hover:bg-opacity-90 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </>
  )}
</div>

                {/* Equipment Info Below Circle */}
                <div className="text-center mt-3 w-full px-2">
                  <h3 className="text-sm font-bold mb-1 text-gray-900 truncate">
                    {item.equipmentName}
                  </h3>
                  <p className="text-xs text-teal-600 font-medium mb-2 truncate">
                    {item.equipmentType}
                  </p>
                  
                  <div className="flex items-center justify-center gap-1 text-xs text-gray-600 mb-3">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{item.location || 'N/A'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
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
        <X className="w-5 h-5 sm:w-6 sm:h-6" />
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
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={() => setCurrentViewerIndex(prev => 
              prev === viewerImages.length - 1 ? 0 : prev + 1
            )}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-60 text-white rounded-full p-3 hover:bg-opacity-80 transition"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

export default EquipmentFinder;