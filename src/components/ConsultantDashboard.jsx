import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  User, Mail, Phone, MapPin, Building2, Users, Plus, Edit, Trash2, Briefcase, 
  Calendar, DollarSign, FileText, LogOut, Camera, Loader2, AlertCircle, 
  CheckCircle2, X, Upload, Home, Save, Settings, Menu, Eye, ArrowRight, Edit3, CreditCard
} from 'lucide-react';

import { 
  formatPhoneInput, 
  handleEnterKeyNavigation, 
  validatePhoneNumber,
  phoneInputProps,
  formatNationalIdInput,
  validateNationalId,
  nationalIdInputProps,
  getCurrencySymbol
} from '../utils/formUtils';

const ConsultantDashboard = () => {
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5550';
  
  const locationOptions = [
    'Saudi Arabia',
    'UAE',
    'India',
    'Singapore',
    'Others'
  ];

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [originalProfile, setOriginalProfile] = useState(null);
  const [freelancers, setFreelancers] = useState([]);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  

  const [editForm, setEditForm] = useState({
    name: '',
    nationalId: '',
    companyName: '',
    location: '',
    customLocation: '',
    mobileNumber: '',
    whatsappNumber: ''
  });

  const [currentPhoto, setCurrentPhoto] = useState(null);
  const [newPhoto, setNewPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [errors, setErrors] = useState({});

  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);



  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get(
        `${API_BASE}/api/consultant/profile`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        const profileData = response.data.profile;
        setProfile(profileData);
        setOriginalProfile(profileData);
        setFreelancers(response.data.freelancers || []);
        
        const profileLocation = profileData.location || '';
        setEditForm({
          name: profileData.name || '',
          nationalId: profileData.national_id || '',
          companyName: profileData.company_name || '',
          location: locationOptions.includes(profileLocation) ? profileLocation : 'Others',
          customLocation: locationOptions.includes(profileLocation) ? '' : profileLocation,
          mobileNumber: profileData.mobile_number || '',
          whatsappNumber: profileData.whatsapp_number || ''
        });
        
        setCurrentPhoto(profileData.profile_photo);
        setPhotoPreview(profileData.profile_photo);
      }
    } catch (err) {
      console.error('Fetch profile error:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setError(err.response?.data?.message || 'Error loading profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePhoneChange = (field, value) => {
    const formatted = formatPhoneInput(value);
    setEditForm(prev => ({ ...prev, [field]: formatted }));
    setHasChanges(true);
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleNationalIdChange = (value) => {
  const formatted = formatNationalIdInput(value);
  setEditForm(prev => ({ ...prev, nationalId: formatted }));
  setHasChanges(true);
  if (errors.nationalId) {
    setErrors(prev => ({ ...prev, nationalId: '' }));
  }
};

 const handlePhotoChange = (e) => {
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
    setNewPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setRemovePhoto(false);
    setHasChanges(true);
  }
};


  const handleRemovePhoto = () => {
  setRemovePhoto(true);
  setNewPhoto(null);
  setPhotoPreview(null);
  setHasChanges(true);
};


  const validateForm = () => {
    const newErrors = {};
    
    if (!editForm.name.trim()) {
      newErrors.name = 'Full name is required';
    }
    const nationalIdValidation = validateNationalId(editForm.nationalId);
if (!nationalIdValidation.isValid) {
  newErrors.nationalId = nationalIdValidation.message;
}
    if (!editForm.location.trim()) {
      newErrors.location = 'Location is required';
    }
    if (editForm.location === 'Others' && !editForm.customLocation.trim()) {
      newErrors.customLocation = 'Please enter your location';
    }
    if (!editForm.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else {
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
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = async () => {
    if (!validateForm()) {
      showMessage('error', 'Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const submitData = new FormData();
      
      const finalLocation = editForm.location === 'Others' 
        ? editForm.customLocation 
        : editForm.location;
      
      submitData.append('name', editForm.name);
      submitData.append('nationalId', editForm.nationalId);
      submitData.append('companyName', editForm.companyName);
      submitData.append('location', finalLocation);
      submitData.append('mobileNumber', editForm.mobileNumber);
      submitData.append('whatsappNumber', editForm.whatsappNumber || editForm.mobileNumber);

      if (newPhoto) {
        submitData.append('profilePhoto', newPhoto);
      }
      if (removePhoto) {
        submitData.append('removePhoto', 'true');
      }

      const response = await axios.put(
        `${API_BASE}/api/consultant/profile`,
        submitData,
        { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          } 
        }
      );

      if (response.data.success) {
        showMessage('success', 'Profile updated successfully!');
        
        // Update local state with returned photo URL
        setProfile(prev => ({
          ...prev,
          name: editForm.name,
          company_name: editForm.companyName,
          location: finalLocation,
          mobile_number: editForm.mobileNumber,
          whatsapp_number: editForm.whatsappNumber || editForm.mobileNumber,
          profile_photo: response.data.profilePhotoUrl || null
        }));
        
        setCurrentPhoto(response.data.profilePhotoUrl || null);
        setPhotoPreview(response.data.profilePhotoUrl || null);
        
        resetEditState();
      } else {
        showMessage('error', response.data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Update error:', error);
      showMessage('error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const resetEditState = () => {
    setNewPhoto(null);
    setRemovePhoto(false);
    setHasChanges(false);
    setErrors({});
  };

  const handleCancelEdit = () => {
    if (hasChanges) {
      setShowCancelDialog(true);
    } else {
      cancelEdit();
    }
  };

  const cancelEdit = () => {
    if (originalProfile) {
      const profileLocation = originalProfile.location || '';
      setEditForm({
        name: originalProfile.name || '',
        nationalId: originalProfile.national_id || '',
        companyName: originalProfile.company_name || '',
        location: locationOptions.includes(profileLocation) ? profileLocation : 'Others',
        customLocation: locationOptions.includes(profileLocation) ? '' : profileLocation,
        mobileNumber: originalProfile.mobile_number || '',
        whatsappNumber: originalProfile.whatsapp_number || ''
      });
      setPhotoPreview(originalProfile.profile_photo);
    }
    resetEditState();
    setShowCancelDialog(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleDeleteFreelancer = async (freelancerId) => {
    if (!window.confirm('Are you sure you want to delete this freelancer profile?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `${API_BASE}/api/consultant/freelancer/${freelancerId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      showMessage('success', 'Freelancer profile deleted successfully');
      fetchProfile();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Error deleting freelancer profile');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-teal-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-teal-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-teal-700 transition"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <h1 className="text-lg font-bold text-gray-900">Dashboard</h1>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
          <Menu className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      <div className="flex h-screen overflow-hidden">
        <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="flex flex-col h-full">
  <div className="p-6 border-b border-gray-200">
    <h1 className="text-xl font-bold text-teal-600">Find-Hire.Co</h1>
    <p className="text-sm text-gray-600 mt-1">
      Welcome, {profile?.name ? profile.name.split(' ')[0] : 'User'}!
    </p>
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
                onClick={() => { setActiveTab('overview'); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                  activeTab === 'overview' ? 'bg-teal-50 text-teal-700' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Briefcase className="w-5 h-5" />
                <span className="font-medium">Overview</span>
              </button>

              <button
                onClick={() => { setActiveTab('edit'); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                  activeTab === 'edit' ? 'bg-teal-50 text-teal-700' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Settings className="w-5 h-5" />
                <span className="font-medium">Edit Profile</span>
              </button>

              <button
                onClick={() => { setActiveTab('freelancers'); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                  activeTab === 'freelancers' ? 'bg-teal-50 text-teal-700' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Users className="w-5 h-5" />
                <span className="font-medium">Freelancers ({freelancers.length})</span>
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

        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-4 lg:p-8">
            {message.text && (
              <div className={`mb-6 p-4 rounded-lg flex items-center justify-between ${
                message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' :
                'bg-red-50 text-red-800 border border-red-200'
              }`}>
                <div className="flex items-center gap-2">
                  {message.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5" />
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

            {activeTab !== 'edit' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-8">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 flex-1">
                    <div className="relative w-20 h-20 rounded-full overflow-hidden border-4 border-teal-100 bg-gray-200 flex-shrink-0 group">
                      {profile?.profile_photo ? (
                        <>
                          <img
                            src={profile.profile_photo}
                            alt={profile.name}
                            className="w-full h-full object-cover"
                            key={profile.profile_photo}
                            onError={(e) => {
                              e.target.src = '/placeholder-avatar.png';
                            }}
                          />
                          <div
                            onClick={() => setShowPhotoModal(true)}
                            className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center cursor-pointer transition"
                          >
                            <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition" />
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <User className="w-10 h-10 text-gray-400" />
                        </div>
                      )}
                    </div>

                    <div className="text-center sm:text-left">
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{profile?.name}</h2>
                      {profile?.company_name && (
                        <p className="text-lg text-teal-600 font-semibold flex items-center justify-center sm:justify-start gap-2 mt-1">
                          <Building2 className="w-5 h-5" />
                          {profile.company_name}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 mt-2 text-xs sm:text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 sm:w-4 sm:h-4" />
                          {profile?.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
                          {profile?.mobile_number}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                          {profile?.location}
                        </span>
                      </div>
               {/* ✅ NEW: Last Updated */}
          {profile?.updated_at && (
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg border border-teal-200">
              <Calendar className="w-4 h-4 text-teal-600" />
              <span className="text-xs font-medium text-gray-700">
                Last Updated:
              </span>
              <span className="text-xs font-bold text-teal-700">
                {new Date(profile.updated_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
            </div>
          )}        
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-teal-600 to-cyan-600 rounded-2xl px-6 py-3 text-white shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                      <Users className="w-8 h-8 opacity-80" />
                      <span className="text-3xl font-bold">{freelancers.length}</span>
                    </div>
                    <h3 className="text-lg font-semibold">Total Freelancers</h3>
                    <p className="text-teal-100 text-sm mt-1">Profiles under management</p>
                  </div>

                  <div className="bg-white rounded-2xl px-6 py-3 shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                      <span className="text-3xl font-bold text-gray-900">
                        {freelancers.filter(f => f.availability_status === 'available').length}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Available</h3>
                    <p className="text-gray-500 text-sm mt-1">Ready for projects</p>
                  </div>

                  <div className="bg-white rounded-2xl px-6 py-3 shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <Briefcase className="w-8 h-8 text-orange-600" />
                      <span className="text-3xl font-bold text-gray-900">
                        {freelancers.filter(f => f.availability_status === 'busy').length}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Busy</h3>
                    <p className="text-gray-500 text-sm mt-1">Currently engaged</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Briefcase className="w-6 h-6 text-teal-600" />
                    Quick Actions
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <button
  onClick={() => navigate('/consultant/add-freelancer')}
  className="flex items-center gap-3 px-4 py-2 rounded-xl border-2 border-teal-200 hover:border-teal-600 hover:bg-teal-50 transition group"
>
  <div className="bg-teal-100 p-2 rounded-xl group-hover:bg-teal-600 transition">
    <Plus className="w-6 h-6 text-teal-600 group-hover:text-white transition" />
  </div>
  <div className="text-left">
    <h3 className="font-semibold text-gray-900">Add Freelancer</h3>
    <p className="text-xs text-gray-500">Create new profile</p>
  </div>
</button>

                    <button
                      onClick={() => setActiveTab('edit')}
                      className="flex items-center gap-3 px-4 py-2 rounded-xl border-2 border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition group"
                    >
                      <div className="bg-gray-100 p-2 rounded-xl group-hover:bg-gray-200 transition">
                        <Edit className="w-6 h-6 text-gray-600" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold text-gray-900">Update Profile</h3>
                        <p className="text-xs text-gray-500">Edit your information</p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {freelancers.slice(0, 3).map((freelancer) => (
                    <div 
                      key={freelancer.id} 
                      onClick={() => navigate(`/consultant/add-freelancer/${freelancer.id}`)}
                      className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-teal-400 hover:shadow-md transition cursor-pointer group"
                    >
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {freelancer.profile_photo ? (
                          <img src={freelancer.profile_photo} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-7 h-7 text-teal-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate group-hover:text-teal-600 transition">
                          {freelancer.first_name} {freelancer.last_name}
                        </h3>
                        <p className="text-sm text-gray-600 truncate">{freelancer.job_title}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${
                          freelancer.availability_status === 'available'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}
                      >
                        {freelancer.availability_status}
                      </span>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-teal-600 transition flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'edit' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Edit3 className="w-6 h-6 text-teal-600" />
                  Edit Profile
                </h2>
{(() => {
  const currentLocation = editForm.location === 'Others' ? editForm.customLocation : editForm.location;
  const currencySymbol = getCurrencySymbol(currentLocation);
  
  return currencySymbol ? (
    <div className="mb-4 p-3 bg-teal-50 border border-teal-200 rounded-lg">
      <p className="text-sm text-teal-800">
        <span className="font-semibold">Current Currency:</span> {currencySymbol}
      </p>
    </div>
  ) : (
    <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
      <p className="text-sm text-gray-600">
        <span className="font-semibold">Location:</span> Custom location (no currency symbol)
      </p>
    </div>
  );
})()}
                <div className="space-y-6">
                 <div className="pb-6 border-b border-gray-100">
  <label className="block text-sm font-medium text-gray-700 mb-3">
    Profile Photo
  </label>
  <div className="flex items-start gap-6">
    {/* Current/Preview Photo Display */}
    <div>
      <p className="text-xs text-gray-500 mb-2">
        {newPhoto ? 'Preview' : 'Current'}
      </p>
      <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-200">
        {photoPreview ? (
          <img
            src={photoPreview}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <User className="w-12 h-12 text-gray-400" />
          </div>
        )}
      </div>
    </div>

    {/* Upload Controls */}
    <div className="flex-1">
      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors inline-flex items-center gap-2">
          <Upload className="w-4 h-4" />
          {photoPreview ? 'Change Photo' : 'Upload Photo'}
          <input
            type="file"
            ref={fileInputRef}
            accept="image/jpeg,image/png,image/jpg,image/webp"
            onChange={handlePhotoChange}
            className="hidden"
          />
        </label>
        
        {photoPreview && (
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
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          onKeyDown={handleEnterKeyNavigation}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                            errors.name ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="John Doe"
                        />
                        {errors.name && (
                          <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                        )}
                      </div>

{/* ← ADD NATIONAL ID FIELD HERE */}
<div className="md:col-span-2">
  <label className="block text-sm font-medium text-gray-700 mb-2">
    National ID <span className="text-red-500">*</span>
  </label>
  <div className="relative">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <CreditCard className="h-4 w-4 text-gray-400" />
    </div>
    <input
      {...nationalIdInputProps}
      value={editForm.nationalId}
      onChange={(e) => handleNationalIdChange(e.target.value)}
      onKeyDown={handleEnterKeyNavigation}
      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
        errors.nationalId ? 'border-red-500' : 'border-gray-300'
      }`}
    />
  </div>
  <p className="text-xs text-gray-500 mt-1">Government-issued ID number</p>
  {errors.nationalId && (
    <p className="text-red-500 text-xs mt-1">{errors.nationalId}</p>
  )}
</div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Company Name
                        </label>
                        <input
                          type="text"
                          value={editForm.companyName}
                          onChange={(e) => handleInputChange('companyName', e.target.value)}
                          onKeyDown={handleEnterKeyNavigation}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          placeholder="Optional"
                        />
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

                  <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100">
                    <button
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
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
                      onClick={handleCancelEdit}
                      disabled={saving}
                      className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'freelancers' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Freelancer Profiles</h2>
                 <button
  onClick={() => navigate('/consultant/add-freelancer')}
  className="flex items-center gap-2 bg-teal-600 text-white px-4 py-3 rounded-xl hover:bg-teal-700 transition shadow-lg"
>
  <Plus className="w-5 h-5" />
  Add Freelancer
</button>
                </div>

        {freelancers.length === 0 ? (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
    <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
    <h3 className="text-xl font-bold text-gray-900 mb-2">No Freelancers Yet</h3>
    <p className="text-gray-600 mb-6">Start building your team by adding freelancer profiles.</p>
    <button
      onClick={() => navigate('/consultant/add-freelancer')}
      className="bg-teal-600 text-white px-6 py-3 rounded-xl hover:bg-teal-700 transition inline-flex items-center gap-2"
    >
      <Plus className="w-5 h-5" />
      Add Your First Freelancer
    </button>
  </div>
) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {freelancers.map((freelancer) => (
    <div
      key={freelancer.id}
      className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition"
    >
      {/* Top: Avatar + Info */}
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 flex items-center justify-center overflow-hidden flex-shrink-0">
          {freelancer.profile_photo ? (
            <img
              src={freelancer.profile_photo}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-7 h-7 text-teal-600" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900 truncate">
              {freelancer.first_name} {freelancer.last_name}
            </h3>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                freelancer.availability_status === 'available'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-orange-100 text-orange-700'
              }`}
            >
              {freelancer.availability_status}
            </span>
          </div>

          <p className="text-xs text-gray-600 flex items-center gap-1 truncate">
            <Briefcase className="w-3.5 h-3.5" />
            {freelancer.job_title}
          </p>

          {freelancer.rate && (
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" />
              {freelancer.rate}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
        <button
          onClick={() => navigate(`/consultant/add-freelancer/${freelancer.id}`)}
          className="flex-1 text-xs flex items-center justify-center gap-1 bg-teal-50 text-teal-700 px-3 py-1.5 rounded-lg hover:bg-teal-100 transition"
        >
          <Edit className="w-3.5 h-3.5" />
          Edit
        </button>
        <button
          onClick={() => handleDeleteFreelancer(freelancer.id)}
          className="text-xs flex items-center justify-center gap-1 bg-red-50 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-100 transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  ))}
</div>

                )}
              </div>
            )}
          </div>
        </main>
      </div>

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
              alt={profile.name}
              className="max-h-[80vh] max-w-full object-contain rounded-lg mx-auto"
            />
            
            <div className="mt-4 text-center">
              <h3 className="font-bold text-gray-900 text-lg">{profile.name}</h3>
              {profile.company_name && (
                <p className="text-teal-600 font-medium">{profile.company_name}</p>
              )}
              <p className="text-gray-600 text-sm">{profile.location}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultantDashboard;