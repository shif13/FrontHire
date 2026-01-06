import React, { useState, useEffect } from 'react';
import { Search, X, MapPin, FileText, Phone, Mail, User, Package, ChevronLeft, ChevronRight, MessageSquare, Building2, DollarSign, 
CheckCircle, Clock, Award, Download, Share2, Copy, Link2, Check, CreditCard, 
Calendar, HomeIcon, Eye, Briefcase } from 'lucide-react';

const Home = () => {
  const [featuredFreelancers, setFeaturedFreelancers] = useState([]);
  const [featuredEquipment, setFeaturedEquipment] = useState([]);
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTagline, setCurrentTagline] = useState(0);
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [currentSearchWord, setCurrentSearchWord] = useState(0);
  
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [equipmentOwnerProfile, setEquipmentOwnerProfile] = useState(null);

  const [showImageViewer, setShowImageViewer] = useState(false);
const [viewerImages, setViewerImages] = useState([]);
const [currentViewerIndex, setCurrentViewerIndex] = useState(0);
const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const [viewAllEquipmentModal, setViewAllEquipmentModal] = useState({
  open: false,
  equipment: [],
  ownerId: null,
  ownerName: null
});

  const [inquiryModal, setInquiryModal] = useState({ 
    open: false, 
    type: null, // 'manpower' or 'equipment'
    targetId: null,
    targetEmail: null, 
    targetName: null 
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

  const taglines = [
    "Rent Heavy Equipment with Ease.",
    "Connecting Experts to Projects.",
    "The Industrial Hiring Hub.",
    "Find Skilled Workers Instantly."
  ];

  const placeholders = [
    "e.g., 'Electrician', 'Excavator Rental'...",
    "e.g., 'Plumber', 'Crane Operator'...",
    "e.g., 'Welder', 'Forklift Rental'...",
    "e.g., 'Carpenter', 'Bulldozer'..."
  ];

  const searchWords = ["Cranes", "Excavators", "Operators", "Electricians", "Plumbers"];

  const carouselImages = [
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&h=400&fit=crop',
    'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&h=400&fit=crop',
    'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=1200&h=400&fit=crop'
  ];

  useEffect(() => {
    fetchFeaturedFreelancers();
    fetchFeaturedEquipment();
    fetchFeaturedJobs();

    const intervals = [
      setInterval(() => setCurrentSlide((prev) => (prev + 1) % carouselImages.length), 5000),
      setInterval(() => setCurrentTagline((prev) => (prev + 1) % taglines.length), 3000),
      setInterval(() => setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length), 3000),
      setInterval(() => setCurrentSearchWord((prev) => (prev + 1) % searchWords.length), 800)
    ];
    
    return () => intervals.forEach(clearInterval);
  }, []);
  
  const ContactCard = ({ icon: Icon, label, value, green }) => (
  <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-3">
    <div
      className={`w-10 h-10 rounded-full flex items-center justify-center ${
        green ? 'bg-green-500' : 'bg-teal-600'
      }`}
    >
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-semibold text-gray-900 truncate">{value}</p>
    </div>
  </div>
);


  const fetchFeaturedFreelancers = async () => {
  try {
    console.log('🔍 Fetching featured freelancers from:', `${API_BASE}/manpower-search/featured`);
    const response = await fetch(`${API_BASE}/manpower-search/featured`);
    
    console.log('📊 Response status:', response.status);
    if (!response.ok) return setFeaturedFreelancers([]);
    
    const data = await response.json();
    console.log('📊 Featured freelancers data:', data);
    
    if (data.success && data.manpower) {
      setFeaturedFreelancers(data.manpower.slice(0, 3).map(p => ({
        id: p.id,
        firstName: p.first_name,
        lastName: p.last_name,
        title: p.job_title,
        profilePhoto: p.profile_photo
      })));
    }
  } catch (error) {
    console.error('Error fetching freelancers:', error);
    setFeaturedFreelancers([]);
  }
};

const fetchFeaturedEquipment = async () => {
  try {
    console.log('🔍 Fetching featured equipment from:', `${API_BASE}/equipment-search/search`);
    const response = await fetch(`${API_BASE}/equipment-search/search`);
    
    console.log('📊 Response status:', response.status);
    if (!response.ok) return setFeaturedEquipment([]);
    
    const data = await response.json();
    console.log('📊 Featured equipment data:', data);
    
    if (data.success && data.data) {
      setFeaturedEquipment(data.data.slice(0, 3).map(eq => {
        let images = [];
        try {
          images = Array.isArray(eq.equipmentImages) ? eq.equipmentImages : 
                   typeof eq.equipmentImages === 'string' ? JSON.parse(eq.equipmentImages) : [];
        } catch (e) {}
        
        return {
          id: eq.id,
          equipmentName: eq.equipmentName,
          equipmentType: eq.equipmentType,
          equipmentImages: images.length > 0 ? images : ['https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=200&h=200&fit=crop'],
          currentImageIndex: 0,
          equipmentDocuments: eq.equipmentDocuments || [], 
          availability: eq.availability,
          description: eq.description,
          location: eq.location,
          contactPerson: eq.contactPerson,
          contactNumber: eq.contactNumber,
          contactEmail: eq.contactEmail,
          user_id: eq.user_id
        };
      }));
    }
  } catch (error) {
    console.error('Error fetching equipment:', error);
    setFeaturedEquipment([]);
  }
};

const fetchFeaturedJobs = async () => {
  try {
    console.log('🔍 Fetching featured jobs from:', `${API_BASE}/job-search/featured/all`);
    const response = await fetch(`${API_BASE}/job-search/featured/all`);
    
    console.log('📊 Response status:', response.status);
    if (!response.ok) return setFeaturedJobs([]);
    
    const data = await response.json();
    console.log('📊 Featured jobs data:', data);
    
    if (data.success && data.jobs) {
      setFeaturedJobs(data.jobs.slice(0, 6)); // Top 6 jobs
    }
  } catch (error) {
    console.error('Error fetching jobs:', error);
    setFeaturedJobs([]);
  }
};

  const fetchAllOwnerEquipment = async (userId, ownerName) => {
  try {
    const response = await fetch(`${API_BASE}/equipment-search/search`);
    const data = await response.json();
    
    if (data.success) {
      // Filter equipment by owner's user_id
      const ownerEquipment = data.data.filter(eq => eq.user_id === userId);
      
      // Parse equipment images
      const parsedEquipment = ownerEquipment.map(eq => {
        let images = [];
        try {
          images = Array.isArray(eq.equipmentImages) ? eq.equipmentImages : 
                   typeof eq.equipmentImages === 'string' ? JSON.parse(eq.equipmentImages) : [];
        } catch (e) {
          console.error('Error parsing images:', e);
        }
        
        return {
          ...eq,
          equipmentImages: images.length > 0 ? images : ['https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=200&h=200&fit=crop']
        };
      });
      
      setViewAllEquipmentModal({
        open: true,
        equipment: parsedEquipment,
        ownerId: userId,
        ownerName: ownerName
      });
    }
  } catch (error) {
    console.error('Error fetching owner equipment:', error);
  }
};

  const getUserInitials = (firstName, lastName) => 
    `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();

  const getUserColor = (firstName, lastName) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-red-500', 'bg-yellow-500', 'bg-teal-500'];
    return colors[(`${firstName}${lastName}`).length % colors.length];
  };

  // Open Freelancer Full Profile (like ManpowerFinder)
  const openFreelancerProfile = async (freelancerId) => {
    try {
      const response = await fetch(`${API_BASE}/manpower-search/details/${freelancerId}`);
      const data = await response.json();
      if (data.success) {
        setSelectedProfile(data.profile);
        setShowProfileModal(true);
      }
    } catch (error) {
      console.error('Error fetching freelancer profile:', error);
    }
  };

  // Open Equipment Full Profile (like EquipmentFinder)
  const openEquipmentProfile = async (equipmentItem) => {
    try {
      setSelectedEquipment(equipmentItem);
      
      // Fetch owner profile
      const response = await fetch(`${API_BASE}/equipment-search/owner-profile/${equipmentItem.user_id}`);
      const data = await response.json();
      
      if (data.success) {
        setEquipmentOwnerProfile(data.data);
      }
      
      setShowEquipmentModal(true);
    } catch (error) {
      console.error('Error fetching equipment owner:', error);
      setShowEquipmentModal(true);
    }
  };

  const closeProfileModal = () => {
    setShowProfileModal(false);
    setSelectedProfile(null);
  };

  const closeEquipmentModal = () => {
    setShowEquipmentModal(false);
    setSelectedEquipment(null);
    setEquipmentOwnerProfile(null);
  };

  const openInquiryModal = (type, targetId, targetEmail, targetName) => {
    setInquiryModal({ open: true, type, targetId, targetEmail, targetName });
    setInquiryForm({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  const closeInquiryModal = () => {
    setInquiryModal({ open: false, type: null, targetId: null, targetEmail: null, targetName: null });
    setInquiryForm({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    
    try {
      const endpoint = inquiryModal.type === 'manpower' ? 'manpower' : 'equipment';
      const idField = inquiryModal.type === 'manpower' ? 'manpowerId' : 'equipmentId';
      
      const response = await fetch(`${API_BASE}/inquiry/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          [idField]: inquiryModal.targetId,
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-white to-gray-50 py-8 sm:py-12 md:py-16">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="text-center mb-6 sm:mb-8">
            <div className="flex flex-col items-center justify-center">
              <div className="relative mb-4">
                <Search className="w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 text-teal-600" strokeWidth={2.5} />
                <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full">
                  <div className="animate-words-flow flex flex-col items-center gap-4 sm:gap-6">
                    {[0, 1, 2, 3, 4].map((offset) => (
                      <span key={offset} className="text-[10px] sm:text-xs font-semibold text-teal-700 whitespace-nowrap">
                        {searchWords[(currentSearchWord + offset) % searchWords.length]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <p key={currentTagline} className="text-sm sm:text-base text-gray-500 transition-opacity duration-500">
                {taglines[currentTagline]}
              </p>
            </div>
          </div>

          <div className="max-w-2xl mx-auto mb-4 sm:mb-6">
            <div className="bg-white rounded-full shadow-sm border border-gray-200 p-1 sm:p-1.5 flex items-center gap-1 sm:gap-2">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 ml-2 sm:ml-3 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchQuery.trim() && (window.location.href = `/search?search=${encodeURIComponent(searchQuery)}`)}
                placeholder={placeholders[currentPlaceholder]}
                className="flex-1 outline-none text-gray-700 text-xs sm:text-sm min-w-0"
              />
              <button
                onClick={() => searchQuery.trim() && (window.location.href = `/search?search=${encodeURIComponent(searchQuery)}`)}
                className="bg-teal-600 hover:bg-teal-700 text-white px-4 sm:px-7 py-1.5 sm:py-2 rounded-full font-medium transition-all text-xs sm:text-sm flex-shrink-0"
              >
                Find
              </button>
            </div>
          </div>

      {/* Carousel */}
          <div className="relative rounded-lg overflow-hidden shadow-md max-w-2xl mx-auto">
            <div className="relative h-48 sm:h-64 md:h-80">
              <img src={carouselImages[currentSlide]} alt="Carousel" className="w-full h-full object-cover" />
              <button onClick={() => setCurrentSlide((prev) => (prev - 1 + carouselImages.length) % carouselImages.length)} className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 sm:p-1.5">
                <ChevronLeft className="w-5 h-5 sm:w-8 sm:h-8" />
              </button>
              <button onClick={() => setCurrentSlide((prev) => (prev + 1) % carouselImages.length)} className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 sm:p-1.5">
                <ChevronRight className="w-5 h-5 sm:w-8 sm:h-8" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Listings */}
      <div className="bg-white py-8 sm:py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-gray-900 mb-6 sm:mb-8 md:mb-12">
            Featured Listings
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
            {featuredFreelancers.map((freelancer) => (
              <div key={`freelancer-${freelancer.id}`} className="flex flex-col items-center group">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mb-2 sm:mb-3">
                  {freelancer.profilePhoto ? (
                    <img src={freelancer.profilePhoto} alt={`${freelancer.firstName} ${freelancer.lastName}`} className="w-full h-full rounded-full object-cover shadow-md group-hover:shadow-lg transition-shadow" />
                  ) : (
                    <div className={`w-full h-full rounded-full flex items-center justify-center text-white text-sm sm:text-base md:text-lg font-bold shadow-md group-hover:shadow-lg transition-shadow ${getUserColor(freelancer.firstName, freelancer.lastName)}`}>
                      {getUserInitials(freelancer.firstName, freelancer.lastName)}
                    </div>
                  )}
                </div>
                <h3 className="text-center font-semibold text-gray-900 mb-1 text-xs sm:text-sm line-clamp-1 px-1 sm:px-2">
                  {freelancer.title}
                </h3>
                <button onClick={() => openFreelancerProfile(freelancer.id)} className="text-teal-600 hover:text-teal-700 text-[10px] sm:text-xs font-medium transition-colors mt-1">
                  View Details
                </button>
              </div>
            ))}

            {featuredEquipment.map((equipment) => (
              <div key={`equipment-${equipment.id}`} className="flex flex-col items-center group">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mb-2 sm:mb-3">
                  <img src={equipment.equipmentImages[0]} alt={equipment.equipmentName} className="w-full h-full rounded-full object-cover shadow-md group-hover:shadow-lg transition-shadow" />
                  {equipment.availability === 'available' && (
                    <div className="absolute bottom-0 right-0 w-4 h-4 sm:w-5 sm:h-5 bg-green-500 border-2 border-white rounded-full"></div>
                  )}
                </div>
                <h3 className="text-center font-semibold text-gray-900 mb-1 text-xs sm:text-sm line-clamp-1 px-1 sm:px-2">
                  {equipment.equipmentName}
                </h3>
                <button onClick={() => openEquipmentProfile(equipment)} className="text-teal-600 hover:text-teal-700 text-[10px] sm:text-xs font-medium transition-colors mt-1">
                  View Details
                </button>
              </div>
            ))}
          </div>

          {featuredFreelancers.length === 0 && featuredEquipment.length === 0 && (
            <div className="text-center text-gray-500 py-6 sm:py-8">
              <p className="text-sm sm:text-base">No featured listings available at the moment.</p>
            </div>
          )}
        </div>
      </div>

      {/* Featured Jobs Section */}
<section className="mb-16">
  <div className="flex items-center justify-between mb-8">
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-2">Latest Job Openings</h2>
      <p className="text-gray-600">Discover exciting career opportunities</p>
    </div>
    <button
      onClick={() => window.location.href = '/jobs'}
      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg hover:shadow-xl"
    >
      View All Jobs
      <ChevronRight className="w-5 h-5" />
    </button>
  </div>

  {featuredJobs.length === 0 ? (
    <div className="text-center py-12 bg-gray-50 rounded-2xl">
      <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <p className="text-gray-600 text-lg">No jobs available at the moment</p>
    </div>
  ) : (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {featuredJobs.map((job) => (
        <div
          key={job.id}
          className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border-2 border-gray-100 hover:border-orange-500 cursor-pointer group"
          onClick={() => window.location.href = `/jobs/${job.id}`}
        >
          {/* Company Logo */}
          {job.company_logo && (
            <div className="flex items-center gap-3 mb-4">
              <img
                src={job.company_logo}
                alt={job.company_name}
                className="w-12 h-12 rounded-lg object-cover border border-gray-200"
              />
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{job.company_name}</p>
                <p className="text-sm text-gray-500">{job.location}</p>
              </div>
            </div>
          )}

          {/* Job Title */}
          <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors line-clamp-2">
            {job.job_title}
          </h3>

          {/* Job Meta */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
              {job.job_type}
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              {job.experience_level}
            </span>
          </div>

          {/* Description */}
          <p className="text-gray-600 text-sm line-clamp-3 mb-4">
            {job.description}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              {new Date(job.posted_date).toLocaleDateString()}
            </div>
            {job.salary_range && (
              <div className="flex items-center gap-1 text-sm font-semibold text-orange-600">
                <DollarSign className="w-4 h-4" />
                {job.salary_range}
              </div>
            )}
          </div>

          {/* Apply Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              window.location.href = `/jobs/${job.id}`;
            }}
            className="w-full mt-4 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all shadow-md hover:shadow-lg"
          >
            View Details
          </button>
        </div>
      ))}
    </div>
  )}
</section>


      {/* Inquiry Modal */}
      {inquiryModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl">
            <div className="p-6 border-b border-teal-600">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Send Inquiry</h2>
                <button onClick={closeInquiryModal} className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Inquiring about: <strong>{inquiryModal.targetName}</strong>
              </p>
            </div>

            <form onSubmit={handleSendInquiry} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900">Your Name *</label>
                <input
                  type="text"
                  required
                  value={inquiryForm.name}
                  onChange={(e) => setInquiryForm({...inquiryForm, name: e.target.value})}
                  className="w-full px-4 py-2 border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900">Your Email *</label>
                <input
                  type="email"
                  required
                  value={inquiryForm.email}
                  onChange={(e) => setInquiryForm({...inquiryForm, email: e.target.value})}
                  className="w-full px-4 py-2 border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900">Phone Number</label>
                <input
                  type="tel"
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({...inquiryForm, phone: e.target.value})}
                  className="w-full px-4 py-2 border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="+1234567890"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900">Subject</label>
                <input
                  type="text"
                  value={inquiryForm.subject}
                  onChange={(e) => setInquiryForm({...inquiryForm, subject: e.target.value})}
                  className="w-full px-4 py-2 border border-teal-600 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder={inquiryModal.type === 'manpower' ? "Job inquiry" : "Rental inquiry"}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900">Message *</label>
                <textarea
                  required
                  value={inquiryForm.message}
                  onChange={(e) => setInquiryForm({...inquiryForm, message: e.target.value})}
                  className="w-full px-4 py-2 border border-teal-600 rounded-lg outline-none resize-none focus:ring-2 focus:ring-teal-500"
                  rows="4"
                  placeholder={inquiryModal.type === 'manpower' ? "I'm interested in hiring you for..." : "I'm interested in renting this equipment..."}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeInquiryModal}
                  className="flex-1 px-6 py-3 border border-teal-600 rounded-lg font-medium transition-colors text-gray-900 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-lg font-medium transition-colors text-white bg-teal-600 hover:bg-teal-700"
                >
                  Send Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

   {showProfileModal && selectedProfile && (
<div className="fixed inset-0 bg-gradient-to-br from-slate-50 to-blue-50 z-50 overflow-y-auto">
  <div className="min-h-screen w-full">

    {/* Header with Back Button */}
    <div className="sticky top-0 bg-white z-10 border-b px-4 sm:px-6 py-3 border-gray-200 flex items-center justify-between">
      <button
        onClick={closeProfileModal}
        className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
      >
        <X className="w-5 h-5" />
        <span>Back</span>
      </button>

      <button
        onClick={() => window.location.href = '/'}
        className="flex items-center gap-2 text-gray-700 hover:text-teal-600 font-medium"
      >
        <HomeIcon className="w-5 h-5" />
        <span className="hidden sm:inline">Home</span>
      </button>
    </div>

    {/* A4 Page Wrapper */}
    <div className="flex justify-center py-6 sm:py-10 bg-gray-100">
      <div className="w-full max-w-[794px] bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">

        {/* Header Section - Attractive Design */}
        <div className="relative">
          
          {/* Background Gradient Banner */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600"></div>
          
          {/* Content Container */}
          <div className="relative pt-20 pb-6 px-4 sm:px-6">
            
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              
              {/* Profile Photo */}
              <div className="relative flex-shrink-0">
                <div className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-white shadow-xl bg-gray-200">
                  {selectedProfile.profile_photo ? (
                    <img
                      src={selectedProfile.profile_photo}
                      alt={`${selectedProfile.first_name} ${selectedProfile.last_name}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-100 to-teal-200">
                      <User className="w-16 h-16 text-teal-600" />
                    </div>
                  )}
                </div>
                
                {/* Availability Badge */}
                {selectedProfile.availability_status === 'available' ? (
                  <div className="absolute bottom-2 right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                ) : (
                  <div className="absolute bottom-2 right-2 w-8 h-8 bg-orange-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                    <Clock className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>

              {/* Info Section */}
              <div className="flex-1 text-center sm:text-left">
                
                {/* Name & Title */}
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                  {selectedProfile.first_name} {selectedProfile.last_name}
                </h1>
                
                <p className="text-xl text-teal-600 font-semibold mb-4">
                  {selectedProfile.job_title}
                </p>

                {/* Info Chips */}
                <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-4">
                  
                  {/* Location */}
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-gray-200 shadow-sm">
                    <MapPin className="w-4 h-4 text-teal-600" />
                    <span className="text-sm font-medium text-gray-700">
                      {selectedProfile.location}
                    </span>
                  </div>

                  {/* Rate */}
                  {selectedProfile.rate && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-gray-200 shadow-sm">
                      <DollarSign className="w-4 h-4 text-teal-600" />
                      <span className="text-sm font-medium text-gray-700">
                        {selectedProfile.rate}
                      </span>
                    </div>
                  )}

                  {/* Availability Status */}
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-sm ${
                    selectedProfile.availability_status === 'available'
                      ? 'bg-green-50 border-2 border-green-200'
                      : 'bg-orange-50 border-2 border-orange-200'
                  }`}>
                    <Clock className={`w-4 h-4 ${
                      selectedProfile.availability_status === 'available'
                        ? 'text-green-600'
                        : 'text-orange-600'
                    }`} />
                    <span className={`text-sm font-semibold ${
                      selectedProfile.availability_status === 'available'
                        ? 'text-green-700'
                        : 'text-orange-700'
                    }`}>
                      {selectedProfile.availability_status === 'available' ? 'Available' : 'Busy'}
                    </span>
                  </div>
                </div>

                {/* Description */}
                {selectedProfile.profile_description && (
                  <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
                    {selectedProfile.profile_description}
                  </p>
                )}
              </div>

              {/* Action Buttons - Desktop */}
              <div className="hidden sm:flex flex-col gap-2 flex-shrink-0">
                <button
                  onClick={() => window.open(`tel:${selectedProfile.mobile_number}`)}
                  className="w-12 h-12 rounded-xl flex items-center justify-center bg-green-600 text-white hover:bg-green-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  title="Call"
                >
                  <Phone className="w-5 h-5" />
                </button>

                {selectedProfile.whatsapp_number && (
                  <button
                    onClick={() =>
                      window.open(
                        `https://wa.me/${selectedProfile.whatsapp_number.replace(/[^0-9]/g, '')}`
                      )
                    }
                    className="w-12 h-12 rounded-xl flex items-center justify-center bg-cyan-500 text-white hover:bg-cyan-600 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                    title="WhatsApp"
                  >
                    <MessageSquare className="w-5 h-5" />
                  </button>
                )}

                <button
                  onClick={() =>
                    openInquiryModal(
                      'manpower',
                      selectedProfile.id,
                      selectedProfile.email,
                      `${selectedProfile.first_name} ${selectedProfile.last_name}`
                    )
                  }
                  className="w-12 h-12 rounded-xl flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  title="Send Inquiry"
                >
                  <Mail className="w-5 h-5" />
                </button>

                <button
                  onClick={() =>
                    openShareModal(
                      'manpower',
                      selectedProfile.id,
                      `${selectedProfile.first_name} ${selectedProfile.last_name}`,
                      selectedProfile.job_title
                    )
                  }
                  className="w-12 h-12 rounded-xl flex items-center justify-center bg-purple-600 text-white hover:bg-purple-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  title="Share"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Decorative Bottom Border */}
          <div className="h-1 bg-gradient-to-r from-teal-500 via-cyan-500 to-teal-500"></div>
        </div>

        {/* Mobile Action Buttons */}
        <div className="sm:hidden grid grid-cols-4 gap-3 p-4 bg-gray-50">
          <button
            onClick={() => window.open(`tel:${selectedProfile.mobile_number}`)}
            className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border-2 border-teal-200 hover:bg-teal-50 transition-all"
          >
            <Phone className="w-5 h-5 text-teal-600" />
            <span className="text-xs font-semibold text-teal-700">Call</span>
          </button>

          {selectedProfile.whatsapp_number && (
            <button
              onClick={() =>
                window.open(
                  `https://wa.me/${selectedProfile.whatsapp_number.replace(/[^0-9]/g, '')}`
                )
              }
              className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border-2 border-green-200 hover:bg-green-50 transition-all"
            >
              <MessageSquare className="w-5 h-5 text-green-600" />
              <span className="text-xs font-semibold text-green-700">Chat</span>
            </button>
          )}

          <button
            onClick={() =>
              openInquiryModal(
                'manpower',
                selectedProfile.id,
                selectedProfile.email,
                `${selectedProfile.first_name} ${selectedProfile.last_name}`
              )
            }
            className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border-2 border-blue-200 hover:bg-blue-50 transition-all"
          >
            <Mail className="w-5 h-5 text-blue-600" />
            <span className="text-xs font-semibold text-blue-700">Email</span>
          </button>

          <button
            onClick={() =>
              openShareModal(
                'manpower',
                selectedProfile.id,
                `${selectedProfile.first_name} ${selectedProfile.last_name}`,
                selectedProfile.job_title
              )
            }
            className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border-2 border-purple-200 hover:bg-purple-50 transition-all"
          >
            <Share2 className="w-5 h-5 text-purple-600" />
            <span className="text-xs font-semibold text-purple-700">Share</span>
          </button>
        </div>

        {/* Content Section */}
        <div className="p-4 sm:p-6">

          {/* Contact Section */}
          <div className="mb-8">
            <h3 className="text-lg sm:text-xl font-bold mb-4 text-gray-900">
              Contact
            </h3>

            {/* Info Bar */}
            {selectedProfile?.last_modified && (
              <div className="mb-5 p-3 rounded-xl border border-teal-200 bg-gradient-to-r from-teal-50 to-cyan-50">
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

                {selectedProfile?.isConsultantManaged && selectedProfile?.managedBy && (
                  <div className="mt-2 pt-2 border-t border-teal-200">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-purple-600" />
                      <span className="text-sm text-gray-700">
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

            {/* Contact Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedProfile?.national_id && (
                <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center gap-3">
                  <FileText className="w-5 h-5 text-teal-600 flex-shrink-0" />
                  <div className="leading-tight">
                    <p className="text-xs text-gray-500">National ID</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedProfile.national_id}
                    </p>
                  </div>
                </div>
              )}

              <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center gap-3">
                <Phone className="w-5 h-5 text-teal-600 flex-shrink-0" />
                <div className="leading-tight">
                  <p className="text-xs text-gray-500">Phone</p>
                  <a
                    href={`tel:${selectedProfile?.mobile_number}`}
                    className="text-sm font-semibold text-gray-900 hover:underline"
                  >
                    {selectedProfile?.mobile_number || '—'}
                  </a>
                </div>
              </div>

              {selectedProfile?.whatsapp_number && (
                <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div className="leading-tight">
                    <p className="text-xs text-gray-500">WhatsApp</p>
                    <a
                      href={`https://wa.me/${selectedProfile.whatsapp_number.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-gray-900 hover:text-green-600"
                    >
                      {selectedProfile.whatsapp_number}
                    </a>
                  </div>
                </div>
              )}

              <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center gap-3">
                <Mail className="w-5 h-5 text-teal-600 flex-shrink-0" />
                <div className="leading-tight min-w-0">
                  <p className="text-xs text-gray-500">Email</p>
                  <a
                    href={`mailto:${selectedProfile?.email}`}
                    className="text-sm font-semibold text-gray-900 hover:underline break-all"
                  >
                    {selectedProfile?.email || '—'}
                  </a>
                </div>
              </div>

              {selectedProfile?.cv_path && (
                <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center gap-3">
                  <FileText className="w-5 h-5 text-teal-600 flex-shrink-0" />
                  <div className="leading-tight">
                    <p className="text-xs text-gray-500">Resume</p>
                    <a
                      href={`${import.meta.env.VITE_BACKEND_URL}/uploads/${selectedProfile.cv_path.split(/[/\\]/).pop()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-teal-600 hover:underline flex items-center gap-1"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Certifications Section */}
          {selectedProfile.certificates && selectedProfile.certificates.length > 0 && (
            <div>
              <h3 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-2 text-gray-900">
                <Award className="w-6 h-6 text-teal-600" />
                Certifications ({selectedProfile.certificates.length})
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedProfile.certificates.map((cert, index) => (
                  <a
                    key={index}
                    href={`${import.meta.env.VITE_BACKEND_URL}/uploads/${cert.split(/[/\\]/).pop()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-200 bg-white hover:border-teal-500 hover:shadow-md transition-all"
                  >
                    <Award className="w-5 h-5 text-teal-600 flex-shrink-0" />
                    <span className="text-sm font-medium text-gray-900 truncate">
                      Cert {index + 1}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  </div>
</div>
)}

{showEquipmentModal && selectedEquipment && (
<div className="fixed inset-0 bg-gradient-to-br from-gray-50 to-gray-100 z-50 overflow-y-auto">
  <div className="min-h-screen w-full">

    {/* Header with Back Button */}
    <div className="sticky top-0 bg-white z-10 border-b px-4 sm:px-6 py-3 border-gray-200 flex items-center justify-between">
      <button
        onClick={closeEquipmentModal}
        className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
      >
        <X className="w-5 h-5" />
        <span>Back</span>
      </button>

      <button
        onClick={() => window.location.href = '/'}
        className="flex items-center gap-2 text-gray-700 hover:text-teal-600 font-medium"
      >
        <HomeIcon className="w-5 h-5" />
        <span className="hidden sm:inline">Home</span>
      </button>
    </div>

    {/* A4 Page Wrapper */}
    <div className="flex justify-center py-6 sm:py-10">
      <div className="w-full max-w-[794px] bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-4 sm:p-6">

          {/* Equipment Header Section */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8 pb-6 border-b">
            
            <div className="flex items-center gap-4 flex-1 min-w-0">
              {/* Equipment Image Thumbnail */}
              <div className="relative group flex-shrink-0">
                {selectedEquipment?.equipmentImages?.[0] ? (
                  <>
                    <img
                      src={selectedEquipment.equipmentImages[0]}
                      alt={selectedEquipment.equipmentName}
                      className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg shadow-md cursor-pointer"
                      onClick={() => {
                        setViewerImages(selectedEquipment.equipmentImages);
                        setCurrentViewerIndex(0);
                        setShowImageViewer(true);
                      }}
                    />

                    <button
                      onClick={() => {
                        setViewerImages(selectedEquipment.equipmentImages);
                        setCurrentViewerIndex(0);
                        setShowImageViewer(true);
                      }}
                      className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center rounded-lg transition-all"
                      title="View images"
                    >
                      <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>

                    {selectedEquipment.equipmentImages.length > 1 && (
                      <div className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white px-1.5 py-0.5 rounded text-xs font-semibold">
                        {selectedEquipment.equipmentImages.length}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center rounded-lg bg-gray-200">
                    <Package className="w-10 h-10 text-teal-600" />
                  </div>
                )}
              </div>

              {/* Equipment Name & Meta */}
              <div className="flex-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
                  {selectedEquipment.equipmentName}
                </h1>

                <p className="text-base sm:text-lg text-teal-600 font-medium mb-2">
                  {selectedEquipment.equipmentType}
                </p>

                {/* Info Chips */}
                <div className="flex flex-wrap gap-2">
                  <div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
                      selectedEquipment.availability === 'available'
                        ? 'bg-green-100'
                        : 'bg-orange-100'
                    }`}
                  >
                    <Clock
                      className={`w-4 h-4 ${
                        selectedEquipment.availability === 'available'
                          ? 'text-green-600'
                          : 'text-orange-600'
                      }`}
                    />
                    <span
                      className={`text-sm font-semibold ${
                        selectedEquipment.availability === 'available'
                          ? 'text-green-700'
                          : 'text-orange-700'
                      }`}
                    >
                      {selectedEquipment.availability === 'available'
                        ? 'Available'
                        : 'On Hire'}
                    </span>
                  </div>

                  {selectedEquipment.description && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100">
                      <span className="text-sm font-medium text-gray-800">
                        {selectedEquipment.description}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Side - Action Buttons (Desktop) */}
            <div className="hidden sm:flex gap-2 flex-shrink-0">
              <button
                onClick={() => window.open(`tel:${equipmentOwnerProfile?.mobile_number}`)}
                className="w-12 h-12 rounded-full flex items-center justify-center bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-md"
                title="Call"
              >
                <Phone className="w-5 h-5" />
              </button>

              {equipmentOwnerProfile?.whatsapp_number && (
                <button
                  onClick={() =>
                    window.open(
                      `https://wa.me/${equipmentOwnerProfile.whatsapp_number.replace(
                        /[^0-9]/g,
                        ''
                      )}`
                    )
                  }
                  className="w-12 h-12 rounded-full flex items-center justify-center bg-green-500 text-white hover:bg-green-600 transition-all shadow-md"
                  title="WhatsApp"
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
              )}

              <button
                onClick={() =>
                  openInquiryModal(
                    'equipment',
                    selectedEquipment.id,
                    equipmentOwnerProfile.email,
                    selectedEquipment.equipmentName
                  )
                }
                className="w-12 h-12 rounded-full flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md"
                title="Send Inquiry"
              >
                <Mail className="w-5 h-5" />
              </button>

              <button
                onClick={() =>
                  openShareModal(
                    'equipment',
                    selectedEquipment.id,
                    selectedEquipment.equipmentName,
                    selectedEquipment.equipmentType
                  )
                }
                className="w-12 h-12 rounded-full flex items-center justify-center bg-purple-600 text-white hover:bg-purple-700 transition-all shadow-md"
                title="Share"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mobile Action Buttons */}
          <div className="sm:hidden flex gap-2 mb-6 pb-6 border-b">
            <button
              onClick={() => window.open(`tel:${equipmentOwnerProfile?.mobile_number}`)}
              className="flex-1 h-12 rounded-lg flex items-center justify-center bg-teal-600 text-white shadow-md"
            >
              <Phone className="w-5 h-5" />
            </button>

            {equipmentOwnerProfile?.whatsapp_number && (
              <button
                onClick={() =>
                  window.open(
                    `https://wa.me/${equipmentOwnerProfile.whatsapp_number.replace(/[^0-9]/g, '')}`
                  )
                }
                className="flex-1 h-12 rounded-lg flex items-center justify-center bg-green-500 text-white shadow-md"
              >
                <MessageSquare className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={() =>
                openInquiryModal(
                  'equipment',
                  selectedEquipment.id,
                  equipmentOwnerProfile.email,
                  selectedEquipment.equipmentName
                )
              }
              className="flex-1 h-12 rounded-lg flex items-center justify-center bg-blue-600 text-white shadow-md"
            >
              <Mail className="w-5 h-5" />
            </button>

            <button
              onClick={() =>
                openShareModal(
                  'equipment',
                  selectedEquipment.id,
                  selectedEquipment.equipmentName,
                  selectedEquipment.equipmentType
                )
              }
              className="flex-1 h-12 rounded-lg flex items-center justify-center bg-purple-600 text-white shadow-md"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          {/* Owner Profile Section */}
          <div className="mb-8">
            <h3 className="text-lg sm:text-xl font-bold mb-4 text-gray-900">
              Owner Information
            </h3>

            <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-xl p-4 border border-teal-200 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-teal-600 flex items-center justify-center overflow-hidden ring-4 ring-white shadow-md">
                  {equipmentOwnerProfile?.profile_photo ? (
                    <img
                      src={equipmentOwnerProfile.profile_photo}
                      className="w-full h-full object-cover"
                      alt={equipmentOwnerProfile.name}
                    />
                  ) : (
                    <User className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  )}
                </div>

                <div>
                  <h4 className="text-base sm:text-lg font-bold text-gray-900">
                    {equipmentOwnerProfile?.name}
                  </h4>
                  {equipmentOwnerProfile?.company_name && (
                    <p className="text-sm text-teal-600 font-semibold">
                      {equipmentOwnerProfile.company_name}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() =>
                  fetchAllOwnerEquipment(
                    selectedEquipment.user_id,
                    equipmentOwnerProfile.name
                  )
                }
                className="text-right"
              >
                <p className="text-xl sm:text-2xl font-bold text-teal-600">
                  {equipmentOwnerProfile?.equipment_count || 0}
                </p>
                <p className="text-xs text-gray-600 font-semibold">View All</p>
              </button>
            </div>
          </div>

          {/* Contact Section */}
          <div className="mb-8">
            <h3 className="text-lg sm:text-xl font-bold mb-4 text-gray-900">
              Contact
            </h3>

            {equipmentOwnerProfile?.updated_at && (
              <div className="mb-5 p-3 rounded-xl border border-teal-200 bg-gradient-to-r from-teal-50 to-cyan-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-teal-600" />
                    <span className="text-sm font-medium text-gray-700">
                      Last Updated:
                    </span>
                  </div>
                  <span className="text-sm font-bold text-teal-700">
                    {new Date(equipmentOwnerProfile.updated_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            )}

            {/* Contact Cards - Matching manpower style */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center gap-3">
                <Phone className="w-5 h-5 text-teal-600 flex-shrink-0" />
                <div className="leading-tight">
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {equipmentOwnerProfile?.mobile_number}
                  </p>
                </div>
              </div>

              {equipmentOwnerProfile?.whatsapp_number && (
                <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div className="leading-tight">
                    <p className="text-xs text-gray-500">WhatsApp</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {equipmentOwnerProfile.whatsapp_number}
                    </p>
                  </div>
                </div>
              )}

              <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center gap-3">
                <Mail className="w-5 h-5 text-teal-600 flex-shrink-0" />
                <div className="leading-tight min-w-0">
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-semibold text-gray-900 break-all">
                    {equipmentOwnerProfile?.email}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center gap-3">
                <MapPin className="w-5 h-5 text-teal-600 flex-shrink-0" />
                <div className="leading-tight">
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {equipmentOwnerProfile?.location}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</div>
)}

      <style>{`
        @keyframes words-flow {
          0% {
            transform: translateY(40px);
          }
          100% {
            transform: translateY(-100px);
          }
        }

        .animate-words-flow {
          animation: words-flow 8s linear infinite;
        }
      `}</style>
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

      {showImageViewer && (
  <div className="fixed inset-0 bg-black bg-opacity-90 z-[9999] flex items-center justify-center">

    {/* Close */}
    <button
      onClick={() => setShowImageViewer(false)}
      className="absolute top-4 right-4 text-white hover:text-red-400"
    >
      <X className="w-8 h-8" />
    </button>

    {/* Prev */}
    {viewerImages.length > 1 && (
      <button
        onClick={() =>
          setCurrentViewerIndex(
            (prev) => (prev - 1 + viewerImages.length) % viewerImages.length
          )
        }
        className="absolute left-4 text-white hover:text-teal-400"
      >
        <ChevronLeft className="w-10 h-10" />
      </button>
    )}

    {/* Image */}
    <img
      src={viewerImages[currentViewerIndex]}
      alt="Equipment"
      className="max-w-[90%] max-h-[90%] rounded-lg shadow-2xl"
    />

    {/* Next */}
    {viewerImages.length > 1 && (
      <button
        onClick={() =>
          setCurrentViewerIndex(
            (prev) => (prev + 1) % viewerImages.length
          )
        }
        className="absolute right-4 text-white hover:text-teal-400"
      >
        <ChevronRight className="w-10 h-10" />
      </button>
    )}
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
                      openEquipmentProfile(item);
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
    </div>
    
  );
};

export default Home;