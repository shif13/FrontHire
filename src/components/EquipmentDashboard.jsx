import React, { useState, useEffect } from 'react';
import { 
  Package, Plus, Edit, Trash2, Upload, X, User, Phone, Mail, MapPin, 
  Building2, AlertCircle, LogOut, Settings, Camera, ToggleRight, ToggleLeft, 
  Eye, Menu, Loader, CheckCircle, Home, FileText, Download, CreditCard, Calendar
} from 'lucide-react';
import { 
  formatPhoneInput, 
  handleEnterKeyNavigation, 
  validatePhoneNumber,
  phoneInputProps,
  getCurrencySymbol, 
  
} from '../utils/formUtils';

const EquipmentDashboard = () => {
  
  const [profile, setProfile] = useState(null);
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [equipmentToDelete, setEquipmentToDelete] = useState(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [equipmentDocumentFiles, setEquipmentDocumentFiles] = useState([]); 
  const [equipmentImageFiles, setEquipmentImageFiles] = useState([]);
  
  const [equipmentForm, setEquipmentForm] = useState({
    equipmentName: '',
    equipmentType: '',
    availability: 'available',
    location: '',
    customLocation:"",
    contactPerson: '',
    contactNumber: '',
    contactEmail: '',
    description: '',
    equipmentImages: [],
    equipmentDocuments: []
  });

  const [profileForm, setProfileForm] = useState({
    name: '',
    companyName: '',
    location: '',
    customLocation: '',
    mobileNumber: '',
    whatsappNumber: '',
    nationalId:'',
    profilePhoto: null,
    profilePhotoPreview: null
  });

  const [removePhoto, setRemovePhoto] = useState(false);

  const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`;

  const locationOptions = [
    'Saudi Arabia',
    'UAE',
    'India',
    'Singapore',
    'Others'
  ];

  useEffect(() => {
    fetchProfileAndEquipment();
  }, []);

  const fetchProfileAndEquipment = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login';
        return;
      }

      const response = await fetch(`${API_BASE}/equipment/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setProfile(data.profile);
        setEquipment((data.equipment || []).map(eq => ({ ...eq, currentImageIndex: 0 })));

        const profileLocation = data.profile.location || '';
        setProfileForm({
          name: data.profile.name || '',
          companyName: data.profile.company_name || '',
          location: locationOptions.includes(profileLocation) ? profileLocation : 'Others',
          customLocation: locationOptions.includes(profileLocation) ? '' : profileLocation,
          mobileNumber: data.profile.mobile_number || '',
          whatsappNumber: data.profile.whatsapp_number || '',
          nationalId: data.profile.national_id || '',
          profilePhoto: null,
          profilePhotoPreview: data.profile.profile_photo || null
        });
        setRemovePhoto(false);
      } else {
        setError(data.message || 'Failed to load profile');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setError('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEquipmentForm(prev => ({ ...prev, [name]: value }));
  };

  const handleEquipmentPhoneChange = (e) => {
    const formatted = formatPhoneInput(e.target.value);
    setEquipmentForm(prev => ({ ...prev, contactNumber: formatted }));
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));
  };

  const handleProfilePhoneChange = (field, value) => {
    const formatted = formatPhoneInput(value);
    setProfileForm(prev => ({ ...prev, [field]: formatted }));
  };

  const handleProfilePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileForm(prev => ({
        ...prev,
        profilePhoto: file,
        profilePhotoPreview: URL.createObjectURL(file)
      }));
      setRemovePhoto(false);
    }
  };

  const handleRemoveProfilePhoto = () => {
    setProfileForm(prev => ({ 
      ...prev, 
      profilePhoto: null, 
      profilePhotoPreview: null 
    }));
    setRemovePhoto(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    if (equipmentForm.equipmentImages.length + files.length > 5) {
      setError('Maximum 5 images allowed');
      return;
    }

    // Create blob URLs for preview only
    const newPreviews = files.map(file => URL.createObjectURL(file));

    // Store BOTH the actual files AND preview URLs
    setEquipmentImageFiles(prev => [...prev, ...files]);
    setEquipmentForm(prev => ({
      ...prev,
      equipmentImages: [...prev.equipmentImages, ...newPreviews]
    }));

    setSuccess('Images ready to upload');
    setTimeout(() => setSuccess(''), 2000);
  };

const handleDocumentUpload = async (e) => {
  const files = Array.from(e.target.files);
  if (files.length === 0) return;

  if (equipmentForm.equipmentDocuments.length + files.length > 10) {
    setError('Maximum 10 documents allowed');
    return;
  }

  // Create blob URLs for preview only
  const newPreviews = files.map(file => ({
    url: URL.createObjectURL(file),
    name: file.name,
    type: file.type
  }));

  // Store BOTH the actual files AND preview data
  setEquipmentDocumentFiles(prev => [...prev, ...files]);
  setEquipmentForm(prev => ({
    ...prev,
    equipmentDocuments: [...prev.equipmentDocuments, ...newPreviews]
  }));

  setSuccess('Documents ready to upload');
  setTimeout(() => setSuccess(''), 2000);
};

  const handleRemoveImage = (index) => {
    // Revoke blob URL to prevent memory leak
    const urlToRevoke = equipmentForm.equipmentImages[index];
    if (urlToRevoke && urlToRevoke.startsWith('blob:')) {
      URL.revokeObjectURL(urlToRevoke);
    }
    
    setEquipmentForm(prev => ({
      ...prev,
      equipmentImages: prev.equipmentImages.filter((_, i) => i !== index)
    }));
    
    setEquipmentImageFiles(prev => prev.filter((_, i) => i !== index));
  };

const handleRemoveDocument = (index) => {
  const docToRemove = equipmentForm.equipmentDocuments[index];
  if (docToRemove && docToRemove.url && docToRemove.url.startsWith('blob:')) {
    URL.revokeObjectURL(docToRemove.url);
  }
  
  setEquipmentForm(prev => ({
    ...prev,
    equipmentDocuments: prev.equipmentDocuments.filter((_, i) => i !== index)
  }));
  
  setEquipmentDocumentFiles(prev => prev.filter((_, i) => i !== index));
};

  const uploadImagesToBackend = async (files) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('equipmentImages', file);
    });

    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/equipment/upload-images`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Image upload failed');
    }
    
    const data = await response.json();
    return data.imageUrls; 
  };

const uploadDocumentsToBackend = async (files) => {
  const formData = new FormData();
  files.forEach(file => {
    formData.append('equipmentDocuments', file);
  });

  const token = localStorage.getItem('token');
  const response = await fetch(`${API_BASE}/equipment/upload-documents`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Document upload failed');
  }
  
  const data = await response.json();
  return data.documentUrls; 
};

const openAddModal = () => {
  setEquipmentImageFiles([]);
  setEquipmentDocumentFiles([]);

  const profLoc = profile?.location || '';

  setEquipmentForm({
    equipmentName: '',
    equipmentType: '',
    availability: 'available',
    // if profile location is one of known options, use it; otherwise empty (user can choose)
    location: locationOptions.includes(profLoc) ? profLoc : (profLoc ? 'Others' : ''),
    customLocation: locationOptions.includes(profLoc) ? '' : profLoc || '',
    contactPerson: profile?.name || '',
    contactNumber: profile?.mobile_number || '',
    contactEmail: profile?.email || '',
    description: '',
    equipmentImages: [],
    equipmentDocuments: []
  });

  setShowAddModal(true);
};


const openEditModal = (eq) => {
  setEditingEquipment(eq);
  setEquipmentImageFiles([]);
  setEquipmentDocumentFiles([]);

  const eqLoc = eq?.location || '';

  setEquipmentForm({
    equipmentName: eq?.equipment_name || '',
    equipmentType: eq?.equipment_type || '',
    availability: eq?.availability || 'available',
    location: locationOptions.includes(eqLoc) ? eqLoc : (eqLoc ? 'Others' : ''),
    customLocation: locationOptions.includes(eqLoc) ? '' : eqLoc || '',
    contactPerson: eq?.contact_person || '',
    contactNumber: eq?.contact_number || '',
    contactEmail: eq?.contact_email || '',
    description: eq?.description || '',
    equipmentImages: Array.isArray(eq?.equipment_images) ? eq.equipment_images : (eq?.equipment_images ? [eq.equipment_images] : []),
    equipmentDocuments: Array.isArray(eq?.equipment_documents) ? eq.equipment_documents : (eq?.equipment_documents ? [eq.equipment_documents] : [])
  });

  setShowEditModal(true);
};


const closeModals = () => {
  // Clean up blob URLs for images
  equipmentForm.equipmentImages.forEach(url => {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  });
  
  equipmentForm.equipmentDocuments.forEach(doc => {
    if (doc && doc.url && doc.url.startsWith('blob:')) {
      URL.revokeObjectURL(doc.url);
    }
  });
  
  setShowAddModal(false);
  setShowEditModal(false);
  setShowProfileModal(false);
  setEditingEquipment(null);
  setEquipmentImageFiles([]);
  setEquipmentDocumentFiles([]); 
  setError('');
  setSuccess('');
};

  const validateEquipmentForm = () => {
    if (!equipmentForm.contactNumber) return true;
    
    const validation = validatePhoneNumber(equipmentForm.contactNumber);
    if (!validation.isValid) {
      setError(validation.message);
      return false;
    }
    return true;
  };

const handleAddEquipment = async (e) => {
  e.preventDefault();

  if (!validateEquipmentForm()) return;

  setSaving(true);
  setUploading(true);
  setError('');

  // Resolve final location and validate custom location if needed
  const finalLocation = equipmentForm.location === 'Others'
    ? (equipmentForm.customLocation && equipmentForm.customLocation.trim()) || null
    : (equipmentForm.location && equipmentForm.location.trim()) || null;

  if (equipmentForm.location === 'Others' && (!equipmentForm.customLocation || !equipmentForm.customLocation.trim())) {
    setError('Please enter a location when "Others" is selected.');
    setSaving(false);
    setUploading(false);
    return;
  }

  try {
    const token = localStorage.getItem('token');

    // STEP 1: Upload images to Cloudinary
    let cloudinaryImageUrls = [];
    if (equipmentImageFiles.length > 0) {
      console.log('📤 Uploading', equipmentImageFiles.length, 'images...');
      cloudinaryImageUrls = await uploadImagesToBackend(equipmentImageFiles);
      console.log('✅ Images uploaded:', cloudinaryImageUrls);
    }

    // STEP 2: Upload documents to Cloudinary
    let cloudinaryDocUrls = [];
    if (equipmentDocumentFiles.length > 0) {
      console.log('📤 Uploading', equipmentDocumentFiles.length, 'documents...');
      cloudinaryDocUrls = await uploadDocumentsToBackend(equipmentDocumentFiles);
      console.log('✅ Documents uploaded:', cloudinaryDocUrls);
    }

    // STEP 3: Create equipment with Cloudinary URLs
    const response = await fetch(`${API_BASE}/equipment/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        equipmentName: equipmentForm.equipmentName.trim(),
        equipmentType: equipmentForm.equipmentType.trim(),
        availability: equipmentForm.availability || 'available',
        location: finalLocation,
        contactPerson: equipmentForm.contactPerson.trim(),
        contactNumber: equipmentForm.contactNumber.trim(),
        contactEmail: equipmentForm.contactEmail.trim().toLowerCase(),
        description: equipmentForm.description ? equipmentForm.description.trim() : null,
        equipmentImages: cloudinaryImageUrls,
        equipmentDocuments: cloudinaryDocUrls
      })
    });

    const data = await response.json();

    if (response.ok && data.success) {
      setSuccess('Equipment added successfully!');

      // Clear blob URLs for images
      equipmentForm.equipmentImages.forEach(url => {
        if (url && typeof url === 'string' && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });

      // Clear blob URLs for documents (handles object {url,name} or string URL)
      equipmentForm.equipmentDocuments.forEach(doc => {
        const url = (doc && typeof doc === 'object' && doc.url) ? doc.url : (typeof doc === 'string' ? doc : null);
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });

      closeModals();
      fetchProfileAndEquipment();
    } else {
      setError(data.message || 'Failed to add equipment');
    }
  } catch (error) {
    console.error('❌ Add equipment error:', error);
    setError('Error adding equipment: ' + error.message);
  } finally {
    setSaving(false);
    setUploading(false);
  }
};


const handleUpdateEquipment = async (e) => {
  e.preventDefault();

  if (!validateEquipmentForm()) return;

  setSaving(true);
  setUploading(true);
  setError('');

  // Resolve final location and validate custom location if needed
  const finalLocation = equipmentForm.location === 'Others'
    ? (equipmentForm.customLocation && equipmentForm.customLocation.trim()) || null
    : (equipmentForm.location && equipmentForm.location.trim()) || null;

  if (equipmentForm.location === 'Others' && (!equipmentForm.customLocation || !equipmentForm.customLocation.trim())) {
    setError('Please enter a location when "Others" is selected.');
    setSaving(false);
    setUploading(false);
    return;
  }

  try {
    const token = localStorage.getItem('token');

    // Separate existing images from new uploads
    const existingImageUrls = (equipmentForm.equipmentImages || []).filter(url =>
      typeof url === 'string' && url.startsWith('http') && !url.startsWith('blob:')
    );

    // Separate existing documents from new uploads (support string URLs and {url,name} objects)
    const existingDocUrls = (equipmentForm.equipmentDocuments || []).map(doc => {
      if (typeof doc === 'string') return doc;
      if (doc && typeof doc === 'object' && doc.url) return doc.url;
      return null;
    }).filter(url => url && url.startsWith('http') && !url.startsWith('blob:'));

    // Upload new images
    let newImageUrls = [];
    if (equipmentImageFiles.length > 0) {
      console.log('📤 Uploading', equipmentImageFiles.length, 'new images...');
      newImageUrls = await uploadImagesToBackend(equipmentImageFiles);
      console.log('✅ New images uploaded:', newImageUrls);
    }

    // Upload new documents
    let newDocUrls = [];
    if (equipmentDocumentFiles.length > 0) {
      console.log('📤 Uploading', equipmentDocumentFiles.length, 'new documents...');
      newDocUrls = await uploadDocumentsToBackend(equipmentDocumentFiles);
      console.log('✅ New documents uploaded:', newDocUrls);
    }

    const allImageUrls = [...existingImageUrls, ...newImageUrls];
    const allDocUrls = [...existingDocUrls, ...newDocUrls];

    const response = await fetch(`${API_BASE}/equipment/update/${editingEquipment.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        equipmentName: equipmentForm.equipmentName.trim(),
        equipmentType: equipmentForm.equipmentType.trim(),
        availability: equipmentForm.availability || 'available',
        location: finalLocation,
        contactPerson: equipmentForm.contactPerson.trim(),
        contactNumber: equipmentForm.contactNumber.trim(),
        contactEmail: equipmentForm.contactEmail.trim().toLowerCase(),
        description: equipmentForm.description ? equipmentForm.description.trim() : null,
        equipmentImages: allImageUrls,
        equipmentDocuments: allDocUrls
      })
    });

    const data = await response.json();

    if (response.ok && data.success) {
      setSuccess('Equipment updated successfully!');

      // Clear blob URLs for images (strings)
      (equipmentForm.equipmentImages || []).forEach(url => {
        if (typeof url === 'string' && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });

      // Clear blob URLs for documents (support object or string)
      (equipmentForm.equipmentDocuments || []).forEach(doc => {
        const url = (doc && typeof doc === 'object' && doc.url) ? doc.url : (typeof doc === 'string' ? doc : null);
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });

      closeModals();
      fetchProfileAndEquipment();
    } else {
      setError(data.message || 'Failed to update equipment');
    }
  } catch (error) {
    console.error('❌ Update equipment error:', error);
    setError('Error updating equipment: ' + error.message);
  } finally {
    setSaving(false);
    setUploading(false);
  }
};

  const handleDeleteEquipment = async () => {
    if (!equipmentToDelete) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/equipment/delete/${equipmentToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess('Equipment deleted successfully!');
        setShowDeleteDialog(false);
        setEquipmentToDelete(null);
        fetchProfileAndEquipment();
      } else {
        setError(data.message || 'Failed to delete equipment');
      }
    } catch (error) {
      console.error('Delete error:', error);
      setError('Error deleting equipment');
    }
  };

  const handleViewDocument = (docUrl) => {
  window.open(docUrl, '_blank');
};

  const handleToggleAvailability = async (eq) => {
    try {
      const token = localStorage.getItem('token');
      const newAvailability = eq.availability === 'available' ? 'on-hire' : 'available';
      
      const response = await fetch(`${API_BASE}/equipment/update/${eq.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          equipmentName: eq.equipment_name,
          equipmentType: eq.equipment_type,
          availability: newAvailability,
          location: eq.location,
          contactPerson: eq.contact_person,
          contactNumber: eq.contact_number,
          contactEmail: eq.contact_email,
          description: eq.description,
          equipmentImages: eq.equipment_images || []
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(`Equipment marked as ${newAvailability === 'available' ? 'Available' : 'On Hire'}`);
        fetchProfileAndEquipment();
      }
    } catch (error) {
      console.error('Toggle error:', error);
      setError('Error updating availability');
    }
  };

  const handleUpdateProfile = async (e) => {
  e.preventDefault();
  setSaving(true);
  setError('');
  setSuccess('');

  const finalLocation = profileForm.location === 'Others'
    ? profileForm.customLocation
    : profileForm.location;

  if (profileForm.location === 'Others' && !profileForm.customLocation.trim()) {
    setError('Please enter your location');
    setSaving(false);
    return;
  }

  // National ID validation
  if (profileForm.nationalId) {
    const trimmed = profileForm.nationalId.trim();
    if (trimmed.length > 0 && (trimmed.length < 5 || trimmed.length > 30)) {
      setError('National ID must be between 5 and 30 characters');
      setSaving(false);
      return;
    }
  }

  const mobileValidation = validatePhoneNumber(profileForm.mobileNumber);
  if (!mobileValidation.isValid) {
    setError(mobileValidation.message);
    setSaving(false);
    return;
  }

  if (profileForm.whatsappNumber) {
    const whatsappValidation = validatePhoneNumber(profileForm.whatsappNumber);
    if (!whatsappValidation.isValid) {
      setError(`WhatsApp ${whatsappValidation.message}`);
      setSaving(false);
      return;
    }
  }

  try {
    const token = localStorage.getItem('token');
    const formData = new FormData();

    formData.append('name', profileForm.name);
    formData.append('companyName', profileForm.companyName);
    formData.append('location', finalLocation);
    formData.append('mobileNumber', profileForm.mobileNumber);
    formData.append('whatsappNumber', profileForm.whatsappNumber);
    formData.append('nationalId', profileForm.nationalId); // ADD THIS

    if (removePhoto) {
      formData.append('removePhoto', 'true');
    }

    if (profileForm.profilePhoto) {
      formData.append('profilePhoto', profileForm.profilePhoto);
    }

    const response = await fetch(`${API_BASE}/equipment/profile`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData,
    });

    const data = await response.json();

    if (response.ok && data.success) {
      setProfile(prev => ({
        ...prev,
        name: profileForm.name,
        company_name: profileForm.companyName,
        location: finalLocation,
        mobile_number: profileForm.mobileNumber,
        whatsapp_number: profileForm.whatsappNumber,
        national_id: profileForm.nationalId, // UPDATE PROFILE
        profile_photo: data.profilePhotoUrl || null
      }));

      setProfileForm(prev => ({
        ...prev,
        profilePhoto: null,
        profilePhotoPreview: data.profilePhotoUrl || null
      }));

      setRemovePhoto(false);

      setSuccess('Profile updated successfully!');
      setTimeout(() => {
        setShowProfileModal(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 1000);
    } else {
      setError(data.message || 'Failed to update profile');
    }
  } catch (error) {
    console.error('Update profile error:', error);
    setError('Error updating profile');
  } finally {
    setSaving(false);
  }
};


  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your dashboard...</p>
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
  <h1 className="text-xl font-bold text-indigo-600">Find-Hire.Co</h1>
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
                  onClick={() => { setShowProfileModal(true); setSidebarOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 text-gray-700 hover:bg-gray-50 transition-colors"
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
              {/* Message Alerts */}
              {success && (
                <div className="mb-6 p-4 rounded-lg flex items-center justify-between bg-green-50 text-green-800 border border-green-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>{success}</span>
                  </div>
                  <button onClick={() => setSuccess('')}>
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
              {error && (
                <div className="mb-6 p-4 rounded-lg flex items-center justify-between bg-red-50 text-red-800 border border-red-200">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    <span>{error}</span>
                  </div>
                  <button onClick={() => setError('')}>
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}

              {/* Profile Card */}
<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-8">
  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:justify-between">
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
      {/* Profile Photo */}
      <div className="relative w-20 h-20 rounded-full overflow-hidden border-4 border-indigo-100 bg-gray-200 flex-shrink-0 group">
        {profile?.profile_photo ? (
          <>
            <img
              src={profile.profile_photo}
              alt={profile.name}
              className="w-full h-full object-cover"
              key={profile.profile_photo}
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

      {/* Profile Info */}
      <div className="text-center sm:text-left">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{profile?.name}</h2>
        {profile?.company_name && (
          <p className="text-sm flex items-center gap-2 mt-1 text-gray-600 justify-center sm:justify-start">
            <Building2 className="w-4 h-4" />
            {profile.company_name}
          </p>
        )}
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
      <div className="text-2xl sm:text-3xl font-bold text-indigo-600">
        {equipment.length}
      </div>
      <p className="text-xs sm:text-sm text-gray-600">Equipment Listed</p>
      
      {/* ✅ NEW: Last Updated */}
      {profile?.updated_at && (
        <p className="text-xs text-gray-500 mt-2 flex items-center justify-center sm:justify-end gap-1">
          <Calendar className="w-3 h-3" />
          Updated: {new Date(profile.updated_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })}
        </p>
      )}
    </div>
  </div>
</div>

              {/* Add Equipment Button */}
              <div className="mb-8">
                <button
                  onClick={openAddModal}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-lg font-semibold"
                >
                  <Plus className="w-5 h-5" />
                  Add New Equipment
                </button>
              </div>

              {/* Equipment List */}
              {equipment.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border-2 border-dashed border-gray-300 p-8 sm:p-12 text-center">
                  <Package className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No Equipment Yet</h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-6">Start by adding your first equipment</p>
                  <button
                    onClick={openAddModal}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Add Your First Equipment
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">My Equipment Inventory</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {equipment.map((eq) => (
                      <div key={eq.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden border border-gray-200">
                        <div className="relative h-40 sm:h-48 bg-gray-100 group">
                          {eq.equipment_images && eq.equipment_images.length > 0 ? (
                            <>
                              <img
                                src={eq.equipment_images[eq.currentImageIndex || 0]}
                                alt={eq.equipment_name}
                                className="w-full h-full object-cover"
                              />
                              {eq.equipment_images.length > 1 && (
                                <>
                                  <button
                                    onClick={() => {
                                      const newIndex = (eq.currentImageIndex || 0) === 0 
                                        ? eq.equipment_images.length - 1 
                                        : (eq.currentImageIndex || 0) - 1;
                                      setEquipment(prev => prev.map(item => 
                                        item.id === eq.id ? { ...item, currentImageIndex: newIndex } : item
                                      ));
                                    }}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={() => {
                                      const newIndex = (eq.currentImageIndex || 0) === eq.equipment_images.length - 1 
                                        ? 0 
                                        : (eq.currentImageIndex || 0) + 1;
                                      setEquipment(prev => prev.map(item => 
                                        item.id === eq.id ? { ...item, currentImageIndex: newIndex } : item
                                      ));
                                    }}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                  </button>
                                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                                    {eq.equipment_images.map((_, index) => (
                                      <button
                                        key={index}
                                        onClick={() => {
                                          setEquipment(prev => prev.map(item => 
                                            item.id === eq.id ? { ...item, currentImageIndex: index } : item
                                          ));
                                        }}
                                        className={`w-2 h-2 rounded-full transition-all ${
                                          (eq.currentImageIndex || 0) === index 
                                            ? 'bg-white w-4' 
                                            : 'bg-white bg-opacity-50 hover:bg-opacity-75'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </>
                              )}
                            </>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400" />
                            </div>
                          )}
                          <div className="absolute top-3 right-3">
                            <button
                              onClick={() => handleToggleAvailability(eq)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-all shadow-md ${
                                eq.availability === 'available'
                                  ? 'bg-green-500 text-white hover:bg-green-600'
                                  : 'bg-yellow-500 text-white hover:bg-yellow-600'
                              }`}
                            >
                              {eq.availability === 'available' ? (
                                <>
                                  <ToggleRight className="w-4 h-4" />
                                  Available
                                </>
                              ) : (
                                <>
                                  <ToggleLeft className="w-4 h-4" />
                                  On Hire
                                </>
                              )}
                            </button>
                          </div>
                          {eq.equipment_images && eq.equipment_images.length > 1 && (
                            <div className="absolute top-3 left-3 bg-black bg-opacity-60 text-white px-2 py-1 rounded text-xs font-semibold">
                              {(eq.currentImageIndex || 0) + 1} / {eq.equipment_images.length}
                            </div>
                          )}
                        </div>

                        <div className="p-4 sm:p-5">
                          <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 truncate">
                            {eq.equipment_name}
                          </h3>
                          <p className="text-xs sm:text-sm font-medium text-indigo-600 mb-3">
                            {eq.equipment_type}
                          </p>
                          {/* Equipment Documents Section */}
{eq.equipment_documents && eq.equipment_documents.length > 0 && (
  <div className="mb-3 pb-3 border-b border-gray-100">
    <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
      <FileText className="w-3 h-3" />
      Documents ({eq.equipment_documents.length})
    </p>
    <div className="flex flex-wrap gap-2">
      {eq.equipment_documents.slice(0, 3).map((doc, idx) => (
        <button
          key={idx}
          onClick={() => handleViewDocument(doc)}
          className="flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs hover:bg-indigo-100 transition"
          title="Click to view document"
        >
          <FileText className="w-3 h-3" />
          Doc {idx + 1}
        </button>
      ))}
      {eq.equipment_documents.length > 3 && (
        <span className="text-xs text-gray-500 self-center">
          +{eq.equipment_documents.length - 3} more
        </span>
      )}
    </div>
  </div>
)}
                         {eq.description && (
  <p className="text-xs sm:text-sm text-gray-600 mb-3">
    {eq.description}
  </p>
)}
                          <div className="space-y-2 mb-4 text-xs text-gray-600">
                            <div className="flex items-center gap-2">
                              <User className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                              <span className="truncate">{eq.contact_person}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                              <span className="truncate">{eq.contact_number}</span>
                            </div>
                            {eq.location && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                <span className="truncate">{eq.location}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2 pt-3 border-t">
                            <button
                              onClick={() => openEditModal(eq)}
                              className="flex-1 flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors font-medium text-sm"
                            >
                              <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                              Edit
                            </button>
                            <button
                              onClick={() => {
                                setEquipmentToDelete(eq);
                                setShowDeleteDialog(true);
                              }}
                              className="px-3 sm:px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                            >
                              <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </main>
        </div>

        {/* Equipment Add/Edit Modal */}
        {(showAddModal || showEditModal) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8">
              <div className="sticky top-0 bg-white border-b px-4 sm:px-6 py-4 flex justify-between items-center rounded-t-2xl">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {editingEquipment ? 'Edit Equipment' : 'Add New Equipment'}
                </h2>
                <button onClick={closeModals} className="text-gray-500 hover:text-gray-700">
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>

              <form onSubmit={showAddModal ? handleAddEquipment : handleUpdateEquipment} className="p-4 sm:p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Equipment Details</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Equipment Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="equipmentName"
                        value={equipmentForm.equipmentName}
                        onChange={handleInputChange}
                        onKeyDown={handleEnterKeyNavigation}
                        placeholder="e.g., Excavator CAT 320"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Equipment Type <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="equipmentType"
                        value={equipmentForm.equipmentType}
                        onChange={handleInputChange}
                        onKeyDown={handleEnterKeyNavigation}
                        placeholder="e.g., Heavy Machinery"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Availability</label>
                      <select
                        name="availability"
                        value={equipmentForm.availability}
                        onChange={handleInputChange}
                        onKeyDown={handleEnterKeyNavigation}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                      >
                        <option value="available">Available</option>
                        <option value="on-hire">On Hire</option>
                      </select>
                    </div>
                    {/* Location */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
 <select
  name="location"
  value={equipmentForm.location}
  onChange={handleInputChange}
  onKeyDown={handleEnterKeyNavigation}
  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
>
  <option value="">Select location</option>
  {locationOptions.map(loc => (
    <option key={loc} value={loc}>{loc}</option>
  ))}
  {!locationOptions.includes('Others') && <option value="Others">Others</option>}
</select>

</div>

{/* Custom Location when Others selected */}
{equipmentForm.location === 'Others' && (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">Enter Location</label>
    <input
      type="text"
      name="customLocation"
      value={equipmentForm.customLocation}
      onChange={handleInputChange}
      onKeyDown={handleEnterKeyNavigation}
      placeholder="Enter your location"
      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
      required
    />
  </div>
)}

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        name="description"
                        value={equipmentForm.description}
                        onChange={handleInputChange}
                        onKeyDown={handleEnterKeyNavigation}
                        rows={3}
                        placeholder="Additional details..."
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none text-sm sm:text-base"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Contact Details</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact Person <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="contactPerson"
                        value={equipmentForm.contactPerson}
                        onChange={handleInputChange}
                        onKeyDown={handleEnterKeyNavigation}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...phoneInputProps}
                        name="contactNumber"
                        value={equipmentForm.contactNumber}
                        onChange={handleEquipmentPhoneChange}
                        onKeyDown={handleEnterKeyNavigation}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">10 digits only</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        name="contactEmail"
                        value={equipmentForm.contactEmail}
                        onChange={handleInputChange}
                        onKeyDown={handleEnterKeyNavigation}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Equipment Images (Max 5)</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center transition-colors hover:border-indigo-500">
                    <Upload className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 mx-auto mb-3" />
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                      id="equipment-images"
                      disabled={uploading || equipmentForm.equipmentImages.length >= 5}
                    />
                    <label htmlFor="equipment-images" className="cursor-pointer">
                      <span className="text-sm font-medium text-indigo-600">
                        {uploading ? 'Uploading...' : 'Click to upload images'}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                    </label>
                  </div>
                  {equipmentForm.equipmentImages.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
                      {equipmentForm.equipmentImages.map((img, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={img}
                            alt={`Equipment ${index + 1}`}
                            className="w-full h-16 sm:h-20 object-cover rounded-lg border-2 border-gray-200"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

{/* Equipment Documents Section*/}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Equipment Certificates & Documents (Max 10)
  </label>
  
  {/* Upload Area */}
  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center transition-colors hover:border-indigo-500">
    <Upload className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 mx-auto mb-3" />
    <input
      type="file"
      accept=".pdf,.doc,.docx,image/*"
      multiple
      onChange={handleDocumentUpload}
      className="hidden"
      id="equipment-documents"
      disabled={uploading || equipmentForm.equipmentDocuments.length >= 10}
    />
    <label htmlFor="equipment-documents" className="cursor-pointer">
      <span className="text-sm font-medium text-indigo-600">
        {uploading ? 'Uploading...' : 'Click to upload documents'}
      </span>
      <p className="text-xs text-gray-500 mt-1">PDF, DOC, or Images up to 10MB each</p>
    </label>
  </div>
  
  {/* Document List - Shows uploaded documents */}
  {equipmentForm.equipmentDocuments.length > 0 && (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
      {equipmentForm.equipmentDocuments.map((doc, index) => {
        // Determine if this is a NEW upload (object with url/name) or EXISTING document (string URL)
        const isNewUpload = typeof doc === 'object' && doc.url;
        const docUrl = isNewUpload ? doc.url : doc;
        const docName = isNewUpload ? doc.name : `Document ${index + 1}`;
        const isPDF = docName.toLowerCase().endsWith('.pdf') || (isNewUpload && doc.type === 'application/pdf');
        const isImage = isNewUpload ? doc.type?.includes('image') : /\.(jpg|jpeg|png|webp)$/i.test(docUrl);
        
        return (
          <div key={index} className="relative group border border-gray-200 rounded-lg p-3 hover:border-indigo-500 transition">
            <div className="flex items-center gap-2">
              {/* Show icon or image preview */}
              {isImage ? (
                <img 
                  src={docUrl} 
                  alt="" 
                  className="w-10 h-10 object-cover rounded flex-shrink-0" 
                />
              ) : isPDF ? (
                <FileText className="w-5 h-5 text-red-500 flex-shrink-0" />
              ) : (
                <FileText className="w-5 h-5 text-blue-500 flex-shrink-0" />
              )}
              
              {/* Document name */}
              <span className="text-xs text-gray-700 truncate flex-1" title={docName}>
                {docName}
              </span>
              
              {/* View button - Only show for EXISTING documents (edit mode) */}
              {!isNewUpload && (
                <button
                  type="button"
                  onClick={() => handleViewDocument(docUrl)}
                  className="flex-shrink-0 bg-indigo-50 text-indigo-600 rounded p-1 hover:bg-indigo-100 transition-colors"
                  title="View document"
                >
                  <Eye className="w-3 h-3" />
                </button>
              )}
              
              {/* Remove button */}
              <button
                type="button"
                onClick={() => handleRemoveDocument(index)}
                className="flex-shrink-0 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remove document"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  )}
</div>



                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
                  <button
                    type="button"
                    onClick={closeModals}
                    className="w-full sm:flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                    disabled={saving || uploading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className={`w-full sm:flex-1 px-6 py-3 rounded-lg font-medium transition-colors ${
                      saving || uploading ? 'bg-gray-400 cursor-not-allowed text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {uploading ? 'Uploading Images...' : saving ? 'Saving...' : editingEquipment ? 'Update Equipment' : 'Add Equipment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Profile Edit Modal */}
        {showProfileModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full my-8">
              <div className="sticky top-0 bg-white border-b px-4 sm:px-6 py-4 flex justify-between items-center rounded-t-2xl">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Edit Profile</h2>
                <button onClick={() => setShowProfileModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>

              <form onSubmit={handleUpdateProfile} className="p-4 sm:p-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                <div className="flex flex-col items-center mb-6">
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-indigo-100 bg-gray-200 mb-4 group">
                    {profileForm.profilePhotoPreview ? (
                      <img src={profileForm.profilePhotoPreview} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-12 h-12 sm:w-14 sm:h-14 text-gray-400" />
                      </div>
                    )}
                    <label 
                      htmlFor="profile-photo-input"
                      className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Camera className="w-8 h-8 text-white" />
                    </label>
                  </div>
                  
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePhotoChange}
                    className="hidden"
                    id="profile-photo-input"
                  />
                  
                  <div className="flex gap-2">
                    <label
                      htmlFor="profile-photo-input"
                      className="px-4 py-2 text-sm bg-indigo-50 text-indigo-600 rounded-lg cursor-pointer hover:bg-indigo-100 transition-colors font-medium"
                    >
                      {profileForm.profilePhotoPreview ? 'Change Photo' : 'Upload Photo'}
                    </label>
                    
                    {profileForm.profilePhotoPreview && (
                      <button
                        type="button"
                        onClick={handleRemoveProfilePhoto}
                        className="px-4 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profileForm.name}
                    onChange={handleProfileChange}
                    onKeyDown={handleEnterKeyNavigation}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                    required
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                  <input
                    type="text"
                    name="companyName"
                    value={profileForm.companyName}
                    onChange={handleProfileChange}
                    onKeyDown={handleEnterKeyNavigation}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                  />
                </div>

{/* National ID */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    National ID
  </label>

  <div className="relative">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <CreditCard className="h-4 w-4 text-gray-400" />
    </div>
    
    <input
      type="text"
      name="nationalId"
      value={profileForm.nationalId}
      onChange={handleProfileChange}
      onKeyDown={handleEnterKeyNavigation}
      maxLength={30}
      placeholder="Passport or National ID number"
      className="w-full pl-10 px-4 py-2.5 border border-gray-300 rounded-lg
                 focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                 outline-none text-sm sm:text-base"
    />
  </div>

  <p className="text-xs text-gray-500 mt-1">Optional: 5–30 characters</p>
</div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...phoneInputProps}
                    name="mobileNumber"
                    value={profileForm.mobileNumber}
                    onChange={(e) => handleProfilePhoneChange('mobileNumber', e.target.value)}
                    onKeyDown={handleEnterKeyNavigation}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">10 digits only</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp Number</label>
                  <input
                    {...phoneInputProps}
                    name="whatsappNumber"
                    value={profileForm.whatsappNumber}
                    onChange={(e) => handleProfilePhoneChange('whatsappNumber', e.target.value)}
                    onKeyDown={handleEnterKeyNavigation}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                  />
                  <p className="text-xs text-gray-500 mt-1">10 digits only</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="location"
                    value={profileForm.location}
                    onChange={handleProfileChange}
                    onKeyDown={handleEnterKeyNavigation}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                    required
                  >
                    <option value="">Select location</option>
                    {locationOptions.map(loc => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                  {profileForm.location && profileForm.location !== 'Others' && (
  <p className="text-xs text-indigo-600 mt-1">
    Currency: {getCurrencySymbol(profileForm.location) || 'No symbol'}
  </p>
)}

                </div>

                {profileForm.location === 'Others' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Enter Location <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="customLocation"
                      value={profileForm.customLocation}
                      onChange={handleProfileChange}
                      onKeyDown={handleEnterKeyNavigation}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm sm:text-base"
                      placeholder="Enter your location"
                      required
                    />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowProfileModal(false)}
                    className="w-full sm:flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className={`w-full sm:flex-1 px-6 py-3 rounded-lg font-medium transition-colors ${
                      saving ? 'bg-gray-400 cursor-not-allowed text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        {showDeleteDialog && equipmentToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-4 sm:p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="bg-red-100 rounded-full p-3">
                  <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">Delete Equipment</h3>
                  <p className="text-xs sm:text-sm text-gray-600">This action cannot be undone</p>
                </div>
              </div>

              <p className="text-sm sm:text-base text-gray-700 mb-6">
                Are you sure you want to delete <span className="font-semibold">"{equipmentToDelete.equipment_name}"</span>?
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  onClick={() => {
                    setShowDeleteDialog(false);
                    setEquipmentToDelete(null);
                  }}
                  className="w-full sm:flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteEquipment}
                  className="w-full sm:flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Photo Preview Modal */}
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
                alt="Profile Preview"
                className="max-h-[80vh] max-w-full object-contain rounded-lg mx-auto"
              />
              
              <div className="mt-4 text-center">
                <h3 className="font-bold text-gray-900 text-lg">{profile.name}</h3>
                {profile.company_name && (
                  <p className="text-indigo-600 font-medium">{profile.company_name}</p>
                )}
                <p className="text-gray-600 text-sm">{profile.location}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default EquipmentDashboard;