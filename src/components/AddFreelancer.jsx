import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { 
  User, 
  Briefcase, 
  Upload, 
  X, 
  Loader2,
  CheckCircle2,
  AlertCircle,
  Camera,
  Save,
  PlusCircle,
  ArrowLeft,
  FileText,
  Award,
  CreditCard,
  Trash2,
  Eye, Calendar
} from 'lucide-react';

// Format National ID
const formatNationalIdInput = (value) => {
  return value.replace(/[^a-zA-Z0-9\s\-\/]/g, '').slice(0, 30);
};

// Validate National ID
const validateNationalId = (nationalId) => {
  if (!nationalId || !nationalId.trim()) {
    return { isValid: false, message: 'National ID is required' };
  }

  const trimmed = nationalId.trim();
  const alphanumeric = trimmed.replace(/[^a-zA-Z0-9]/g, '');
  
  if (alphanumeric.length < 5) {
    return { isValid: false, message: 'National ID must be at least 5 characters' };
  }
  
  if (alphanumeric.length > 30) {
    return { isValid: false, message: 'National ID must not exceed 30 characters' };
  }
  
  return { isValid: true, formatted: trimmed };
};

const AddEditFreelancerForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5550';
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    nationalId: '',
    jobTitle: '',
    availabilityStatus: 'available',
    availableFrom: '',
    rate: '',
    profileDescription: ''
  });

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState(null);
  const [currentProfilePhoto, setCurrentProfilePhoto] = useState(null);
  
  const [cv, setCv] = useState(null);
  const [cvPreview, setCvPreview] = useState(null);
  const [currentCv, setCurrentCv] = useState(null);
  
  const [certificates, setCertificates] = useState([]);
  const [currentCertificates, setCurrentCertificates] = useState([]);
  const [certificatesToDelete, setCertificatesToDelete] = useState([]);
  
  const [errors, setErrors] = useState({});
  const [lastModified, setLastModified] = useState(null);

  const photoInputRef = useRef(null);
  const cvInputRef = useRef(null);
  const certificatesInputRef = useRef(null);
  const inputRefs = useRef([]);

  const isEditMode = !!id;

  useEffect(() => {
    if (isEditMode) {
      fetchFreelancerData();
    }
  }, [id]);

  const fetchFreelancerData = async () => {
    setFetching(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_BASE}/api/consultant/profile`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        const freelancer = response.data.freelancers.find(f => f.id === parseInt(id));
        
        if (freelancer) {
          setFormData({
            firstName: freelancer.first_name || '',
            lastName: freelancer.last_name || '',
            nationalId: freelancer.national_id || '',
            jobTitle: freelancer.job_title || '',
            availabilityStatus: freelancer.availability_status || 'available',
            availableFrom: freelancer.available_from ? freelancer.available_from.split('T')[0] : '',
            rate: freelancer.rate || '',
            profileDescription: freelancer.profile_description || ''
          });
          
          setCurrentProfilePhoto(freelancer.profile_photo);
          setProfilePhotoPreview(freelancer.profile_photo);
          setCurrentCv(freelancer.cv_path);
          setCvPreview(freelancer.cv_path);
          
          const certs = freelancer.certificates || [];
          setCurrentCertificates(certs);
          setLastModified(freelancer.last_modified || freelancer.updated_at);
          
        }
      }
    } catch (error) {
      console.error('Error fetching freelancer:', error);
      showMessage('error', 'Error loading freelancer data');
    } finally {
      setFetching(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleKeyDown = (e, currentIndex) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextIndex = currentIndex + 1;
      if (inputRefs.current[nextIndex]) {
        inputRefs.current[nextIndex].focus();
      }
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleNationalIdChange = (value) => {
    const formatted = formatNationalIdInput(value);
    setFormData(prev => ({ ...prev, nationalId: formatted }));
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
      setProfilePhoto(file);
      setProfilePhotoPreview(URL.createObjectURL(file));
      setErrors(prev => ({ ...prev, profilePhoto: '' }));
    }
  };

  const handleRemovePhoto = () => {
    setProfilePhoto(null);
    setProfilePhotoPreview(null);
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  };

  const handleCvChange = (e) => {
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
      setCv(file);
      setCvPreview(file.name);
      setErrors(prev => ({ ...prev, cv: '' }));
    }
  };

  const handleRemoveCv = () => {
    setCv(null);
    setCvPreview(null);
    if (cvInputRef.current) {
      cvInputRef.current.value = '';
    }
  };

  const handleCertificatesChange = (e) => {
    const files = Array.from(e.target.files);
    
    const totalCerts = currentCertificates.length + certificates.length + files.length;
    if (totalCerts > 10) {
      showMessage('error', 'Maximum 10 certificates allowed');
      return;
    }

    const validFiles = [];

    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        showMessage('error', `${file.name} is too large (max 10MB)`);
        continue;
      }
      if (!['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        showMessage('error', `${file.name} must be PDF or image`);
        continue;
      }
      validFiles.push(file);
    }

    setCertificates(prev => [...prev, ...validFiles]);
  };

  const handleRemoveCertificate = (index, isExisting = false) => {
    if (isExisting) {
      const certToDelete = currentCertificates[index];
      setCertificatesToDelete(prev => [...prev, certToDelete]);
      setCurrentCertificates(prev => prev.filter((_, i) => i !== index));
    } else {
      setCertificates(prev => prev.filter((_, i) => i !== index));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    
    const nationalIdValidation = validateNationalId(formData.nationalId);
    if (!nationalIdValidation.isValid) {
      newErrors.nationalId = nationalIdValidation.message;
    }
    
    if (!formData.jobTitle.trim()) newErrors.jobTitle = 'Job title is required';
    if (!formData.rate.trim()) newErrors.rate = 'Rate is required';
    
    if (!isEditMode && !profilePhoto && !profilePhotoPreview) {
      newErrors.profilePhoto = 'Profile photo is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (saveAndAddAnother = false) => {
    if (!validateForm()) {
      showMessage('error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const submitData = new FormData();
      
      submitData.append('firstName', formData.firstName);
      submitData.append('lastName', formData.lastName);
      submitData.append('nationalId', formData.nationalId);
      submitData.append('jobTitle', formData.jobTitle);
      submitData.append('availabilityStatus', formData.availabilityStatus);
      submitData.append('availableFrom', formData.availableFrom || '');
      submitData.append('rate', formData.rate);
      submitData.append('profileDescription', formData.profileDescription || '');

      if (profilePhoto) {
        submitData.append('profilePhoto', profilePhoto);
      }
      
      if (isEditMode && !profilePhoto && !currentProfilePhoto) {
        submitData.append('removePhoto', 'true');
      }

      if (cv) {
        submitData.append('cv', cv);
      }
      
      if (isEditMode && !cv && !currentCv) {
        submitData.append('removeCv', 'true');
      }

      certificates.forEach(cert => {
        submitData.append('certificates', cert);
      });

      if (isEditMode && certificatesToDelete.length > 0) {
        submitData.append('deleteCertificates', JSON.stringify(certificatesToDelete));
      }

      if (isEditMode) {
        submitData.append('keepExistingCertificates', 'true');
      }

      const url = isEditMode 
        ? `${API_BASE}/api/consultant/freelancer/${id}`
        : `${API_BASE}/api/consultant/freelancer`;
      
      const method = isEditMode ? 'put' : 'post';

      const response = await axios[method](url, submitData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        showMessage('success', `Freelancer ${isEditMode ? 'updated' : 'added'} successfully!`);
        
        if (!saveAndAddAnother) {
          setTimeout(() => navigate('/consultantdashboard'), 1500);
        } else {
          setFormData({
            firstName: '',
            lastName: '',
            nationalId: '',
            jobTitle: '',
            availabilityStatus: 'available',
            availableFrom: '',
            rate: '',
            profileDescription: ''
          });
          setProfilePhoto(null);
          setProfilePhotoPreview(null);
          setCv(null);
          setCvPreview(null);
          setCertificates([]);
          setErrors({});
          window.scrollTo(0, 0);
        }
      }
    } catch (error) {
      console.error('Submit error:', error);
      showMessage('error', error.response?.data?.message || 'Error saving freelancer');
    } finally {
      setLoading(false);
    }
  };

  const navigateBack = () => {
    navigate('/consultantdashboard');
  };

  // View CV function
  const viewCV = () => {
    if (!currentCv) {
      showMessage('error', 'CV not found');
      return;
    }
    const cvUrl = `${API_BASE}/uploads/${currentCv}`;
    window.open(cvUrl, '_blank', 'noopener,noreferrer');
  };

  // View Certificate function
  const viewCertificate = (certPath) => {
    if (!certPath) {
      showMessage('error', 'Certificate not found');
      return;
    }
    const certUrl = `${API_BASE}/uploads/${certPath}`;
    window.open(certUrl, '_blank', 'noopener,noreferrer');
  };

  if (fetching) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-teal-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <button 
            onClick={navigateBack}
            className="flex items-center gap-2 text-teal-600 hover:text-teal-700 font-medium mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditMode ? 'Edit Freelancer Profile' : 'Add Freelancer Profile'}
          </h1>
          <p className="text-gray-600 mt-2">
            {isEditMode ? 'Update freelancer information' : 'Create a new freelancer profile'}
          </p>
        </div>

        {message.text && (
          <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
            message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' :
            'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{message.text}</span>
            <button onClick={() => setMessage({ type: '', text: '' })} className="ml-auto">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="p-6 lg:p-8">
            {isEditMode && lastModified && (
  <div className="mb-6 p-4 bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg border border-teal-200">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Calendar className="w-5 h-5 text-teal-600" />
        <span className="text-sm font-medium text-gray-700">
          Last Updated:
        </span>
      </div>
      <span className="text-sm font-bold text-teal-700">
        {new Date(lastModified).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </span>
    </div>
  </div>
)}

            {/* Profile Photo */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Camera className="w-6 h-6 text-teal-600" />
                Profile Photo <span className="text-red-500">*</span>
              </h2>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                  {profilePhotoPreview ? (
                    <img src={profilePhotoPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-16 h-16 text-teal-600" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition font-medium">
                      <Upload className="w-5 h-5" />
                      {profilePhotoPreview ? 'Change Photo' : 'Upload Photo'}
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/jpg,image/webp"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>
                    {profilePhotoPreview && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-6 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition font-medium"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">JPG, PNG, or WEBP • Max 5MB</p>
                  {errors.profilePhoto && (
                    <p className="text-red-500 text-sm mt-1">{errors.profilePhoto}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-6 h-6 text-teal-600" />
                Personal Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={el => inputRefs.current[0] = el}
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 0)}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition ${
                      errors.firstName ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="John"
                  />
                  {errors.firstName && (
                    <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={el => inputRefs.current[1] = el}
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 1)}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition ${
                      errors.lastName ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Doe"
                  />
                  {errors.lastName && (
                    <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    National ID <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CreditCard className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      ref={el => inputRefs.current[2] = el}
                      type="text"
                      maxLength={30}
                      placeholder="Enter National ID"
                      value={formData.nationalId}
                      onChange={(e) => handleNationalIdChange(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, 2)}
                      className={`w-full pl-11 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition ${
                        errors.nationalId ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Government-issued ID number (5-30 characters)</p>
                  {errors.nationalId && (
                    <p className="text-red-500 text-sm mt-1">{errors.nationalId}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Professional Details */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Briefcase className="w-6 h-6 text-teal-600" />
                Professional Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={el => inputRefs.current[3] = el}
                    type="text"
                    value={formData.jobTitle}
                    onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 3)}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition ${
                      errors.jobTitle ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., Crane Operator, Electrician, Welder"
                  />
                  {errors.jobTitle && (
                    <p className="text-red-500 text-sm mt-1">{errors.jobTitle}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rate <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={el => inputRefs.current[4] = el}
                    type="text"
                    value={formData.rate}
                    onChange={(e) => handleInputChange('rate', e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 4)}
                    className={`w-full px-4 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition ${
                      errors.rate ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="200/hr, 2000/day, etc."
                  />
                  {errors.rate && (
                    <p className="text-red-500 text-sm mt-1">{errors.rate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Availability Status
                  </label>
                  <select
                    ref={el => inputRefs.current[5] = el}
                    value={formData.availabilityStatus}
                    onChange={(e) => handleInputChange('availabilityStatus', e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 5)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                  >
                    <option value="available">Available</option>
                    <option value="busy">Busy</option>
                  </select>
                </div>

                {formData.availabilityStatus === 'busy' && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Available From
                    </label>
                    <input
                      ref={el => inputRefs.current[6] = el}
                      type="date"
                      value={formData.availableFrom}
                      onChange={(e) => handleInputChange('availableFrom', e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, 6)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                    />
                  </div>
                )}

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profile Description
                  </label>
                  <textarea
                    value={formData.profileDescription}
                    onChange={(e) => handleInputChange('profileDescription', e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition resize-none"
                    placeholder="Describe skills, experience, qualifications..."
                  />
                </div>
              </div>
            </div>

            {/* CV Upload */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FileText className="w-6 h-6 text-teal-600" />
                CV / Resume (Optional)
              </h2>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-teal-500 transition">
                {cvPreview ? (
                  <div className="flex items-center justify-between bg-teal-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="w-6 h-6 text-teal-600" />
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{cvPreview}</p>
                        <p className="text-xs text-gray-500">CV uploaded</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isEditMode && currentCv && !cv && (
                        <button
                          type="button"
                          onClick={viewCV}
                          className="p-1.5 hover:bg-teal-100 rounded-lg transition"
                          title="View CV"
                        >
                          <Eye className="w-4 h-4 text-teal-600" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleRemoveCv}
                        className="p-1.5 hover:bg-red-100 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="cursor-pointer flex items-center gap-3 justify-center py-2">
                    <Upload className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-teal-600 font-semibold text-sm">Click to upload CV</p>
                      <p className="text-xs text-gray-500">PDF or Word • Max 10MB</p>
                    </div>
                    <input
                      ref={cvInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleCvChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Certificates */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="w-6 h-6 text-teal-600" />
                Certificates (Optional)
              </h2>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-teal-500 transition">
                <label className="cursor-pointer flex items-center gap-3 justify-center py-2 mb-3">
                  <Upload className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-teal-600 font-semibold text-sm">Click to upload certificates</p>
                    <p className="text-xs text-gray-500">PDF or Images • Max 10MB each • Up to 10 files</p>
                  </div>
                  <input
                    ref={certificatesInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    multiple
                    onChange={handleCertificatesChange}
                    className="hidden"
                  />
                </label>

                {/* Existing Certificates */}
                {isEditMode && currentCertificates.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-600 mb-2">Current Certificates:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {currentCertificates.map((cert, index) => (
                        <div
                          key={`current-${index}`}
                          className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg border border-gray-200"
                        >
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <Award className="w-4 h-4 text-teal-600 flex-shrink-0" />
                            <span className="text-xs text-gray-700">Certificate {index + 1}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => viewCertificate(cert)}
                              className="p-1 hover:bg-teal-50 rounded transition-colors"
                              title="View Certificate"
                            >
                              <Eye className="w-3.5 h-3.5 text-teal-600" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveCertificate(index, true)}
                              className="p-1 hover:bg-red-50 rounded transition-colors"
                              title="Remove"
                            >
                              <X className="w-3.5 h-3.5 text-red-600" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Certificates */}
                {certificates.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-600 mb-2">
                      {isEditMode ? `New Certificates (${currentCertificates.length + certificates.length}/10):` : `Certificates (${certificates.length}/10):`}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {certificates.map((file, index) => (
                        <div
                          key={`new-${index}`}
                          className="flex items-center justify-between p-2.5 bg-blue-50 rounded-lg border border-blue-200"
                        >
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                            <span className="text-xs text-blue-700 truncate">
                              {file.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveCertificate(index, false)}
                            className="p-1 hover:bg-red-50 rounded transition-colors"
                            title="Remove"
                          >
                            <X className="w-3.5 h-3.5 text-red-600" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save & Return
                  </>
                )}
              </button>

              {!isEditMode && (
                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-cyan-600 text-white rounded-xl hover:bg-cyan-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <PlusCircle className="w-5 h-5" />
                  Save & Add Another
                </button>
              )}

              <button
                type="button"
                onClick={navigateBack}
                disabled={loading}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition font-medium disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddEditFreelancerForm;