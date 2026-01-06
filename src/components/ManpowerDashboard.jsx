import React, { useState, useEffect } from 'react';
import { 
  User, 
  Briefcase, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  DollarSign, 
  FileText, 
  Award, 
  Edit3, 
  Save, 
  LogOut,
  X, 
  Upload, 
  Download, 
  Trash2, 
  Eye, 
  CheckCircle, 
  AlertCircle,
  Loader,
  MessageSquare,
  Settings,
  Menu,
  Camera,
  Home,
  IdCard
} from 'lucide-react';
import { 
  formatPhoneInput, 
  handleEnterKeyNavigation, 
  validatePhoneNumber,
  getCurrencySymbol,
  formatNationalIdInput,
  validateNationalId,
  nationalIdInputProps,
  phoneInputProps 
} from '../utils/formUtils';

const ManpowerDashboard = () => {
  const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5550';

  // Location options constant
  const locationOptions = [
    'Saudi Arabia',
    'UAE',
    'India',
    'Singapore',
    'Others'
  ];

  // State Management
  const [activeTab, setActiveTab] = useState('edit');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showProfilePreview, setShowProfilePreview] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Profile Data
  const [profile, setProfile] = useState(null);
  const [originalProfile, setOriginalProfile] = useState(null);

  // Edit Form State
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    jobTitle: '',
    availabilityStatus: 'available',
    availableFrom: '',
    location: '',
    customLocation: '',
    rate: '',
    mobileNumber: '',
    whatsappNumber: '',
    profileDescription: '',
    nationalId: ''  
  });

  // File States
  const [profilePhotoPreview, setProfilePhotoPreview] = useState(null);
  const [newProfilePhoto, setNewProfilePhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [newCV, setNewCV] = useState(null);
  const [newCertificates, setNewCertificates] = useState([]);
  const [certificatesToDelete, setCertificatesToDelete] = useState([]);

  // Form Validation
  const [errors, setErrors] = useState({});

  // Fetch Profile
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/api/manpower/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      if (data.success && data.profile) {
        const profileData = data.profile;
        setProfile(profileData);
        setOriginalProfile(profileData);
        
        setEditForm({
          firstName: profileData.first_name || '',
          lastName: profileData.last_name || '',
          jobTitle: profileData.job_title || '',
          availabilityStatus: profileData.availability_status || 'available',
          availableFrom: profileData.available_from ? 
            new Date(profileData.available_from).toISOString().split('T')[0] : '',
          location: locationOptions.includes(profileData.location) ? profileData.location : 'Others',
          customLocation: locationOptions.includes(profileData.location) ? '' : profileData.location,
          rate: profileData.rate || '',
          mobileNumber: profileData.mobile_number || '',
          whatsappNumber: profileData.whatsapp_number || '',
          profileDescription: profileData.profile_description || '',
          nationalId: profileData.national_id || ''
        });
      } else {
        showMessage('error', data.message || 'Failed to load profile');
      }
    } catch (error) {
      console.error('Fetch profile error:', error);
      showMessage('error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleInputChange = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Phone number handler with validation
  const handlePhoneChange = (field, value) => {
    const formatted = formatPhoneInput(value);
    setEditForm(prev => ({ ...prev, [field]: formatted }));
    setHasChanges(true);
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // National ID handler
const handleNationalIdChange = (e) => {
  const formatted = formatNationalIdInput(e.target.value);
  setEditForm(prev => ({ ...prev, nationalId: formatted }));
  setHasChanges(true);
  if (errors.nationalId) {
    setErrors(prev => ({ ...prev, nationalId: '' }));
  }
};

  const handleProfilePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showMessage('error', 'Photo size must be less than 5MB');
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
        showMessage('error', 'Photo must be JPG, PNG, or WEBP');
        return;
      }
      setNewProfilePhoto(file);
      setProfilePhotoPreview(URL.createObjectURL(file));
      setRemovePhoto(false);
      setHasChanges(true);
    }
  };

  const handleRemovePhoto = () => {
    setRemovePhoto(true);
    setNewProfilePhoto(null);
    setProfilePhotoPreview(null);
    setHasChanges(true);
  };

  const handleCVChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        showMessage('error', 'CV size must be less than 10MB');
        return;
      }
      if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
        showMessage('error', 'CV must be PDF or Word document');
        return;
      }
      setNewCV(file);
      setHasChanges(true);
    }
  };

  const handleCertificatesChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      if (file.size > 10 * 1024 * 1024) {
        showMessage('error', `${file.name} is too large (max 10MB)`);
        return false;
      }
      const validTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
        'image/jpg'
      ];
      if (!validTypes.includes(file.type)) {
        showMessage('error', `${file.name} has invalid type`);
        return false;
      }
      return true;
    });
    
    setNewCertificates(prev => [...prev, ...validFiles]);
    setHasChanges(true);
  };

  const handleDeleteOldCertificate = (certPath) => {
    setCertificatesToDelete(prev => [...prev, certPath]);
    setHasChanges(true);
  };

  const handleRemoveNewCertificate = (index) => {
    setNewCertificates(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!editForm.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!editForm.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!editForm.jobTitle.trim()) {
      newErrors.jobTitle = 'Job title is required';
    }
    if (!editForm.location.trim()) {
      newErrors.location = 'Location is required';
    }
    if (editForm.location === 'Others' && !editForm.customLocation.trim()) {
      newErrors.customLocation = 'Please enter your location';
    }
     if (!editForm.nationalId || !editForm.nationalId.trim()) {
    newErrors.nationalId = 'National ID is required';
  } else {
    const finalLocation = editForm.location === 'Others' ? editForm.customLocation : editForm.location;
    const nationalIdValidation = validateNationalId(editForm.nationalId, finalLocation);
    if (!nationalIdValidation.isValid) {
      newErrors.nationalId = nationalIdValidation.message;
    }
  }
    if (!editForm.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else {
      // Phone validation
      const mobileValidation = validatePhoneNumber(editForm.mobileNumber);
      if (!mobileValidation.isValid) {
        newErrors.mobileNumber = mobileValidation.message;
      }
    }
    if (editForm.whatsappNumber) {
      const whatsappValidation = validatePhoneNumber(editForm.whatsappNumber);
      if (!whatsappValidation.isValid) {
        newErrors.whatsappNumber = whatsappValidation.message;
      }
    }
    if (editForm.availabilityStatus === 'busy' && !editForm.availableFrom) {
      newErrors.availableFrom = 'Available from date is required when status is busy';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSave = async () => {
  if (!validateForm()) {
    showMessage('error', 'Please fill in all required fields correctly');
    return;
  }

  setSaving(true);
  try {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    
    // Determine final location value
    const finalLocation = editForm.location === 'Others' ? editForm.customLocation : editForm.location;
    
    // Add all form fields
    formData.append('firstName', editForm.firstName);
    formData.append('lastName', editForm.lastName);
    formData.append('jobTitle', editForm.jobTitle);
    formData.append('availabilityStatus', editForm.availabilityStatus);
    if (editForm.availableFrom) {
      formData.append('availableFrom', editForm.availableFrom);
    }
    formData.append('location', finalLocation);
    if (editForm.rate) {
      formData.append('rate', editForm.rate);
    }
    formData.append('mobileNumber', editForm.mobileNumber);
    if (editForm.whatsappNumber) {
      formData.append('whatsappNumber', editForm.whatsappNumber);
    }
    if (editForm.profileDescription) {
      formData.append('profileDescription', editForm.profileDescription);
    }
    formData.append('nationalId', editForm.nationalId); 

    // Profile photo handling
    if (newProfilePhoto) {
      formData.append('profilePhoto', newProfilePhoto);
    }
    if (removePhoto) {
      formData.append('removePhoto', 'true');
    }
    
    // CV handling
    if (newCV) {
      formData.append('cv', newCV);
    }
    
    // The backend will handle merging with existing ones
    if (newCertificates.length > 0) {
      newCertificates.forEach(cert => {
        formData.append('certificates', cert);
      });
    }
    
    // Only send delete list if there are certificates to delete
    if (certificatesToDelete.length > 0) {
      formData.append('deleteCertificates', JSON.stringify(certificatesToDelete));
    }
    
    // This flag prevents certificate deletion when none are uploaded
    if (newCertificates.length === 0 && certificatesToDelete.length === 0) {
      formData.append('keepExistingCertificates', 'true');
    }

    const response = await fetch(`${API_BASE}/api/manpower/profile`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const data = await response.json();
    
    if (data.success) {
      showMessage('success', 'Profile updated successfully!');
      await fetchProfile(); // Reload fresh data
      resetEditState();
    } else {
      showMessage('error', data.message || 'Failed to update profile');
    }
  } catch (error) {
    console.error('Update error:', error);
    showMessage('error', 'Failed to update profile');
  } finally {
    setSaving(false);
  }
};

  const resetEditState = () => {
    setNewProfilePhoto(null);
    setProfilePhotoPreview(null);
    setRemovePhoto(false);
    setNewCV(null);
    setNewCertificates([]);
    setCertificatesToDelete([]);
    setHasChanges(false);
    setErrors({});
  };

  const handleCancel = () => {
    if (hasChanges) {
      setShowCancelDialog(true);
    } else {
      cancelEdit();
    }
  };

  const cancelEdit = () => {
    if (originalProfile) {
      setEditForm({
        firstName: originalProfile.first_name || '',
        lastName: originalProfile.last_name || '',
        jobTitle: originalProfile.job_title || '',
        availabilityStatus: originalProfile.availability_status || 'available',
        availableFrom: originalProfile.available_from ? 
          new Date(originalProfile.available_from).toISOString().split('T')[0] : '',
        location: locationOptions.includes(originalProfile.location) ? originalProfile.location : 'Others',
        customLocation: locationOptions.includes(originalProfile.location) ? '' : originalProfile.location,
        rate: originalProfile.rate || '',
        mobileNumber: originalProfile.mobile_number || '',
        whatsappNumber: originalProfile.whatsapp_number || '',
        profileDescription: originalProfile.profile_description || '',
        nationalId: originalProfile.national_id || ''
      });
    }
    resetEditState();
    setShowCancelDialog(false);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

const viewCV = () => {
  if (!profile?.cv_path) {
    showMessage('error', 'CV not found');
    return;
  }
  const cvUrl = `${API_BASE}/uploads/${profile.cv_path}`;
  window.open(cvUrl, '_blank', 'noopener,noreferrer');
};

const viewCertificate = (certPath) => {
  if (!certPath) {
    showMessage('error', 'Certificate not found');
    return;
  }
  const certUrl = `${API_BASE}/uploads/${certPath}`;
  window.open(certUrl, '_blank', 'noopener,noreferrer');
};

  const getCurrentCertificates = () => {
    if (!profile?.certificates) return [];
    const certs = Array.isArray(profile.certificates) ? profile.certificates : [];
    return certs.filter(cert => !certificatesToDelete.includes(cert));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-teal-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <>      
    <div className="min-h-screen bg-gray-50">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
          <h1 className="text-lg font-bold text-gray-900">Dashboard</h1>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
            <Menu className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
            <div className="flex flex-col h-full">
              <div className="p-6 border-b border-gray-200">
                <h1 className="text-xl font-bold text-teal-600">Find-Hire.Co</h1>
                <p className="text-sm text-gray-600 mt-1">Welcome, {profile?.first_name}!</p>
              </div>

              <nav className="flex-1 p-4 overflow-y-auto">
                <a
                  href="/"
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Home className="w-5 h-5" />
                  <span className="font-medium">Home</span>
                </a>

                <button
                  onClick={() => { setActiveTab('edit'); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                    activeTab === 'edit'
                      ? 'bg-teal-50 text-teal-700'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                  <span className="font-medium">Edit Profile</span>
                </button>

                <div className="border-t border-gray-200 my-4"></div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </nav>
            </div>
          </aside>

          {/* Overlay */}
          {sidebarOpen && (
            <div 
              className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-7xl mx-auto p-4 lg:p-8">
              {/* Message Alert */}
              {message.text && (
                <div className={`mb-6 p-4 rounded-lg flex items-center justify-between ${
                  message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' :
                  'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  <div className="flex items-center gap-2">
                    {message.type === 'success' ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <AlertCircle className="w-5 h-5" />
                    )}
                    <span>{message.text}</span>
                  </div>
                  <button onClick={() => setMessage({ type: '', text: '' })}>
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}

              {/* Profile Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-8">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:justify-between">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                    
                    {/* Profile Photo with View Hover */}
                    <div className="relative w-20 h-20 rounded-full overflow-hidden border-4 border-teal-100 bg-gray-200 flex-shrink-0 group">
                      {profile?.profile_photo ? (
                        <>
                          <img
                            src={`${profile.profile_photo}?t=${Date.now()}`}
                            alt={`${profile.first_name} ${profile.last_name}`}
                            className="w-full h-full object-cover"
                            key={profile.profile_photo}
                          />
                          {/* Hover overlay for view option */}
                          <div
                            onClick={() => setShowPhotoModal(true)}
                            className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center cursor-pointer transition"
                            title="View Photo"
                          >
                            <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition" />
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <User className="w-10 h-10 text-gray-400" />
                        </div>
                      )}
                      {/* Availability indicator */}
                      <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white ${
                        profile?.availability_status === 'available' ? 'bg-green-500' : 'bg-orange-500'
                      }`} />
                    </div>

                    {/* Profile Info */}
                    <div className="text-center sm:text-left">
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                        {profile?.first_name} {profile?.last_name}
                      </h2>
                      <p className="text-xl text-teal-600 font-semibold mb-3">
                        {profile?.job_title}
                      </p>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 mt-2 text-xs sm:text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
                          {profile?.mobile_number}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                          {profile?.location}
                        </span>
                      </div>
                    </div>
                  </div>
{/* Status Badge */}
<div className="text-center sm:text-right">
  <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
    profile?.availability_status === 'available'
      ? 'bg-green-100 text-green-800'
      : 'bg-orange-100 text-orange-800'
  }`}>
    {profile?.availability_status === 'available' ? '✓ Available' : 'Busy'}
  </span>
  {profile?.availability_status === 'busy' && profile?.available_from && (
    <p className="text-xs text-gray-600 mt-2">
      Available from: {new Date(profile.available_from).toLocaleDateString()}
    </p>
  )}
  
  {/* ✅ NEW: Last Updated */}
  {profile?.last_modified && (
    <p className="text-xs text-gray-500 mt-2 flex items-center justify-center sm:justify-end gap-1">
      <Calendar className="w-3 h-3" />
      Updated: {new Date(profile.last_modified).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })}
    </p>
  )}
</div>
                </div>
              </div>

              {/* Edit Profile Form */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Edit3 className="w-6 h-6 text-teal-600" />
                  Edit Profile
                </h2>

                <form onSubmit={(e) => e.preventDefault()}>
                  <div className="space-y-6">
                    {/* Profile Photo Section */}
                    <div className="pb-6 border-b border-gray-100">
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Profile Photo
                      </label>
                      <div className="flex items-start gap-6">
                        {/* Current Photo */}
                        <div>
                          <p className="text-xs text-gray-500 mb-2">Current</p>
                          {profile?.profile_photo && !removePhoto ? (
                            <img
                              src={profile.profile_photo}
                              alt="Current"
                              className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
                            />
                          ) : (
                            <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
                              <User className="w-12 h-12 text-gray-400" />
                            </div>
                          )}
                        </div>

                        {/* Preview Photo */}
                        {profilePhotoPreview && (
                          <div>
                            <p className="text-xs text-gray-500 mb-2">Preview</p>
                            <img
                              src={profilePhotoPreview}
                              alt="Preview"
                              className="w-24 h-24 rounded-full object-cover border-2 border-teal-500"
                            />
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex-1">
                          <div className="flex flex-wrap gap-2">
                            <label className="cursor-pointer px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors inline-flex items-center gap-2">
                              <Upload className="w-4 h-4" />
                              Change Photo
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/jpg,image/webp"
                                onChange={handleProfilePhotoChange}
                                className="hidden"
                              />
                            </label>
                            {(profile?.profile_photo || profilePhotoPreview) && (
                              <button
                                type="button"
                                onClick={handleRemovePhoto}
                                className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors inline-flex items-center gap-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                Remove
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-2">
                            JPG, PNG, or WEBP • Max 5MB
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Personal Information */}
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-4">Personal Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            First Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={editForm.firstName}
                            onChange={(e) => handleInputChange('firstName', e.target.value)}
                            onKeyDown={handleEnterKeyNavigation}
                            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                              errors.firstName ? 'border-red-500' : 'border-gray-300'
                            }`}
                          />
                          {errors.firstName && (
                            <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Last Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={editForm.lastName}
                            onChange={(e) => handleInputChange('lastName', e.target.value)}
                            onKeyDown={handleEnterKeyNavigation}
                            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                              errors.lastName ? 'border-red-500' : 'border-gray-300'
                            }`}
                          />
                          {errors.lastName && (
                            <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>
                          )}
                        </div>

{/* National ID */}
<div className="md:col-span-2">
  <label className="block text-sm font-medium text-gray-700 mb-2">
    National ID <span className="text-red-500">*</span>
  </label>
  <div className="relative">
    <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
    <input
      {...nationalIdInputProps}
      value={editForm.nationalId}
      onChange={handleNationalIdChange}
      onKeyDown={handleEnterKeyNavigation}
      className={`w-full px-4 py-2 pl-10 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
        errors.nationalId ? 'border-red-500' : 'border-gray-300'
      }`}
    />
  </div>
  <p className="text-xs text-gray-500 mt-1">Your ID number from your country</p>
  {errors.nationalId && (
    <p className="text-red-500 text-xs mt-1">{errors.nationalId}</p>
  )}
</div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Mobile Number <span className="text-red-500">*</span>
                          </label>
                          <input
                            {...phoneInputProps}
                            value={editForm.mobileNumber}
                            onChange={(e) => handlePhoneChange('mobileNumber', e.target.value)}
                            onKeyDown={handleEnterKeyNavigation}
                            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                              errors.mobileNumber ? 'border-red-500' : 'border-gray-300'
                            }`}
                          />
                          <p className="text-xs text-gray-500 mt-1">10 digits only</p>
                          {errors.mobileNumber && (
                            <p className="text-red-500 text-xs mt-1">{errors.mobileNumber}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            WhatsApp Number
                          </label>
                          <input
                            {...phoneInputProps}
                            value={editForm.whatsappNumber}
                            onChange={(e) => handlePhoneChange('whatsappNumber', e.target.value)}
                            onKeyDown={handleEnterKeyNavigation}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          />
                          <p className="text-xs text-gray-500 mt-1">10 digits only</p>
                          {errors.whatsappNumber && (
                            <p className="text-red-500 text-xs mt-1">{errors.whatsappNumber}</p>
                          )}
                        </div>
                        
                        {/* Location Dropdown */}
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Location <span className="text-red-500">*</span>
                          </label>
                          <select
                            value={editForm.location}
                            onChange={(e) => handleInputChange('location', e.target.value)}
                            onKeyDown={handleEnterKeyNavigation}
                            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                              errors.location ? 'border-red-500' : 'border-gray-300'
                            }`}
                          >
                            <option value="">Select location</option>
                            {locationOptions.map(loc => (
                              <option key={loc} value={loc}>{loc}</option>
                            ))}
                          </select>
                          {errors.location && (
                            <p className="text-red-500 text-xs mt-1">{errors.location}</p>
                          )}
                        </div>

                        {/* Custom Location Input (conditionally shown) */}
                        {editForm.location === 'Others' && (
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Enter Location <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={editForm.customLocation}
                              onChange={(e) => handleInputChange('customLocation', e.target.value)}
                              onKeyDown={handleEnterKeyNavigation}
                              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                                errors.customLocation ? 'border-red-500' : 'border-gray-300'
                              }`}
                              placeholder="Enter your location"
                            />
                            {errors.customLocation && (
                              <p className="text-red-500 text-xs mt-1">{errors.customLocation}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Professional Information */}
                    <div className="pt-6 border-t border-gray-100">
                      <h3 className="font-semibold text-gray-900 mb-4">Professional Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Job Title <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={editForm.jobTitle}
                            onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                            onKeyDown={handleEnterKeyNavigation}
                            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                              errors.jobTitle ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="e.g., Crane Operator, Electrician"
                          />
                          {errors.jobTitle && (
                            <p className="text-red-500 text-xs mt-1">{errors.jobTitle}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Availability Status <span className="text-red-500">*</span>
                          </label>
                          <select
                            value={editForm.availabilityStatus}
                            onChange={(e) => handleInputChange('availabilityStatus', e.target.value)}
                            onKeyDown={handleEnterKeyNavigation}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          >
                            <option value="available">Available</option>
                            <option value="busy">Busy</option>
                          </select>
                        </div>
                        {editForm.availabilityStatus === 'busy' && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Available From <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="date"
                              value={editForm.availableFrom}
                              onChange={(e) => handleInputChange('availableFrom', e.target.value)}
                              onKeyDown={handleEnterKeyNavigation}
                              min={new Date().toISOString().split('T')[0]}
                              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                                errors.availableFrom ? 'border-red-500' : 'border-gray-300'
                              }`}
                            />
                            {errors.availableFrom && (
                              <p className="text-red-500 text-xs mt-1">{errors.availableFrom}</p>
                            )}
                          </div>
                        )}
                        
                        {/* Rate with Dynamic Currency Symbol */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Rate (Optional)
  </label>
  <div className="relative">
    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-lg">
      {getCurrencySymbol(editForm.location === 'Others' ? editForm.customLocation : editForm.location)}
    </span>
    <input
      type="text"
      value={editForm.rate}
      onChange={(e) => handleInputChange('rate', e.target.value)}
      onKeyDown={handleEnterKeyNavigation}
      className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
      placeholder="    200/hr"
    />
  </div>
</div>
                        
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Profile Description
                          </label>
                          <textarea
                            value={editForm.profileDescription}
                            onChange={(e) => handleInputChange('profileDescription', e.target.value)}
                            onKeyDown={handleEnterKeyNavigation}
                            rows={4}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                            placeholder="Describe your experience, skills, and what makes you a great hire..."
                          />
                        </div>
                      </div>
                    </div>

                    {/* Documents Section */}
                    <div className="pt-6 border-t border-gray-100">
                      <h3 className="font-semibold text-gray-900 mb-4">Documents</h3>
                      
                      {/* CV Upload */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Profile (CV)
                        </label>
                        <div className="space-y-3">
                          {profile?.cv_path && (
                            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                              <div className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-green-600" />
                                <span className="text-sm font-medium text-green-800">CV Uploaded</span>
                              </div>
                              <button
                                type="button"
                                onClick={viewCV}
                                className="text-green-600 hover:text-green-700"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                          {newCV && (
                            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                              <div className="flex items-center gap-2">
                                <FileText className="w-5 h-5 text-blue-600" />
                                <span className="text-sm font-medium text-blue-800">
                                  New: {newCV.name}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setNewCV(null)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">
                            <Upload className="w-4 h-4" />
                            {profile?.cv_path || newCV ? 'Replace CV' : 'Upload CV'}
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx"
                              onChange={handleCVChange}
                              className="hidden"
                            />
                          </label>
                          <p className="text-xs text-gray-500">PDF or Word • Max 10MB</p>
                        </div>
                      </div>

                      {/* Certificates Upload */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Certificates
                        </label>
                        
                        {/* Existing Certificates */}
                        {getCurrentCertificates().length > 0 && (
                          <div className="mb-4">
                            <p className="text-xs text-gray-500 mb-2">Existing Certificates:</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {getCurrentCertificates().map((cert, index) => (
                                <div
                                  key={index}
                                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                                >
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <Award className="w-4 h-4 text-teal-600 flex-shrink-0" />
                                    <span className="text-sm text-gray-700">Certificate {index + 1}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => viewCertificate(cert)}
                                      className="p-1 hover:bg-teal-50 rounded transition-colors"
                                      title="View Certificate"
                                    >
                                      <Eye className="w-4 h-4 text-teal-600" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteOldCertificate(cert)}
                                      className="p-1 hover:bg-red-50 rounded transition-colors"
                                      title="Remove"
                                    >
                                      <X className="w-4 h-4 text-red-600" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* New Certificates */}
                        {newCertificates.length > 0 && (
                          <div className="mb-4">
                            <p className="text-xs text-gray-500 mb-2">New Certificates:</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {newCertificates.map((cert, index) => (
                                <div
                                  key={index}
                                  className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200"
                                >
                                  <div className="flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-blue-600" />
                                    <span className="text-sm text-blue-700 truncate max-w-[150px]">
                                      {cert.name}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveNewCertificate(index)}
                                    className="p-1 hover:bg-red-50 rounded transition-colors"
                                    title="Remove"
                                  >
                                    <X className="w-4 h-4 text-red-600" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Upload Button */}
                        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">
                          <Upload className="w-4 h-4" />
                          Add Certificates
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,image/jpeg,image/png,image/jpg"
                            multiple
                            onChange={handleCertificatesChange}
                            className="hidden"
                          />
                        </label>
                        <p className="text-xs text-gray-500 mt-2">
                          PDF, Word, or Images • Max 10MB each
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100">
                      <button
                        type="submit"
                        onClick={handleSave}
                        disabled={saving}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                      >
                        {saving ? (
                          <>
                            <Loader className="w-5 h-5 animate-spin" />
                            <span>Saving...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-5 h-5" />
                            <span>Save Changes</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={saving}
                        className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </main>
        </div>

        {/* Cancel Confirmation Dialog */}
        {showCancelDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Discard Changes?</h3>
                  <p className="text-sm text-gray-600">You have unsaved changes</p>
                </div>
              </div>
              <p className="text-gray-600 mb-6">
                Are you sure you want to cancel? All your changes will be lost.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={cancelEdit}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Discard Changes
                </button>
                <button
                  onClick={() => setShowCancelDialog(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Keep Editing
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Profile Photo View Modal */}
        {showPhotoModal && profile?.profile_photo && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" 
            onClick={() => setShowPhotoModal(false)}
          >
            <div 
              className="relative bg-white rounded-2xl shadow-2xl p-4 sm:p-6 max-w-3xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowPhotoModal(false)}
                className="absolute top-2 right-2 bg-black bg-opacity-60 text-white rounded-full p-2 hover:bg-opacity-80 transition z-10"
              >
                <X className="w-5 h-5" />
              </button>
              
              <img
                src={profile.profile_photo}
                alt={`${profile.first_name} ${profile.last_name}`}
                className="max-h-[80vh] max-w-full object-contain rounded-lg mx-auto"
              />
              
              <div className="mt-4 text-center">
                <h3 className="font-bold text-gray-900 text-lg">
                  {profile.first_name} {profile.last_name}
                </h3>
                <p className="text-teal-600 font-medium">{profile.job_title}</p>
                <p className="text-gray-600 text-sm">{profile.location}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ManpowerDashboard;