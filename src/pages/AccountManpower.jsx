import React, { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, Briefcase, MapPin, DollarSign, Phone, MessageSquare, FileText, Upload, Camera, Award, CheckCircle, Clock, 
Calendar, X, IdCard, Shield } from 'lucide-react';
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

const AccountManpower = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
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

  const [files, setFiles] = useState({
    profilePhoto: null,
    cv: null,
    certificates: []
  });

  const [fileNames, setFileNames] = useState({
    profilePhoto: '',
    cv: '',
    certificates: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [acceptedPrivacyPolicy, setAcceptedPrivacyPolicy] = useState(false);
const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const locationOptions = [
    'Saudi Arabia',
    'UAE',
    'India',
    'Singapore',
    'Others'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  // Phone number handler with validation
  const handlePhoneChange = (e) => {
    const { name, value } = e.target;
    const formatted = formatPhoneInput(value);
    setFormData(prev => ({ ...prev, [name]: formatted }));
    if (error) setError('');
  };

  // National ID handler
  const handleNationalIdChange = (e) => {
    const formatted = formatNationalIdInput(e.target.value);
    setFormData(prev => ({ ...prev, nationalId: formatted }));
    if (error) setError('');
  };

  const handleFileChange = (e, type) => {
    const selectedFiles = e.target.files;
    
    if (type === 'profilePhoto' && selectedFiles[0]) {
      setFiles(prev => ({ ...prev, profilePhoto: selectedFiles[0] }));
      setFileNames(prev => ({ ...prev, profilePhoto: selectedFiles[0].name }));
    } else if (type === 'cv' && selectedFiles[0]) {
      setFiles(prev => ({ ...prev, cv: selectedFiles[0] }));
      setFileNames(prev => ({ ...prev, cv: selectedFiles[0].name }));
    } else if (type === 'certificates') {
      const filesArray = Array.from(selectedFiles);
      setFiles(prev => ({ ...prev, certificates: filesArray }));
      setFileNames(prev => ({ 
        ...prev, 
        certificates: `${filesArray.length} file(s)` 
      }));
    }
  };

  const handleSubmit = async () => {
    console.log('=== FORM SUBMISSION STARTED ===');
    setError('');

    // Determine final location value
    const finalLocation = formData.location === 'Others' ? formData.customLocation : formData.location;

    // Validation
    if (!formData.firstName || !formData.lastName || !formData.email || 
        !formData.password || !formData.jobTitle || !formData.mobileNumber || 
        !formData.location) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.location === 'Others' && !formData.customLocation.trim()) {
      setError('Please enter your location');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    // Phone validation
    const mobileValidation = validatePhoneNumber(formData.mobileNumber);
    if (!mobileValidation.isValid) {
      setError(mobileValidation.message);
      return;
    }

    if (formData.whatsappNumber) {
      const whatsappValidation = validatePhoneNumber(formData.whatsappNumber);
      if (!whatsappValidation.isValid) {
        setError(`WhatsApp ${whatsappValidation.message}`);
        return;
      }
    }

    // National ID validation (required field)
    if (!formData.nationalId || !formData.nationalId.trim()) {
      setError('National ID is required');
      return;
    }
    
    const nationalIdValidation = validateNationalId(formData.nationalId, finalLocation);
    if (!nationalIdValidation.isValid) {
      setError(nationalIdValidation.message);
      return;
    }

    if (formData.availabilityStatus === 'busy' && !formData.availableFrom) {
      setError('Please select when you will be available');
      return;
    }

    // Privacy policy validation
if (!acceptedPrivacyPolicy) {
  setError('You must accept the Privacy Policy to continue');
  return;
}

    console.log('✅ Validation passed');
    setLoading(true);

    try {
      console.log('📝 Creating FormData...');
      const formDataToSend = new FormData();
      
      Object.keys(formData).forEach(key => {
        if (key === 'location') {
          formDataToSend.append(key, finalLocation);
          console.log(`  - ${key}: ${finalLocation}`);
        } else if (key !== 'customLocation' && formData[key]) {
          formDataToSend.append(key, formData[key]);
          console.log(`  - ${key}: ${formData[key]}`);
        }
      });

      if (files.profilePhoto) {
        formDataToSend.append('profilePhoto', files.profilePhoto);
        console.log(`  - profilePhoto: ${files.profilePhoto.name} (${files.profilePhoto.size} bytes)`);
      }
      if (files.cv) {
        formDataToSend.append('cv', files.cv);
        console.log(`  - cv: ${files.cv.name} (${files.cv.size} bytes)`);
      }
      if (files.certificates.length > 0) {
        files.certificates.forEach((file, index) => {
          formDataToSend.append('certificates', file);
          console.log(`  - certificate[${index}]: ${file.name} (${file.size} bytes)`);
        });
      }

      console.log('🚀 Sending POST request to backend');
      console.log('⏱️ Starting fetch...');
      
      const startTime = Date.now();
      
      const API_BASE = import.meta.env.VITE_BACKEND_URL;
      const response = await fetch(`${API_BASE}/api/manpower/signup`, {
        method: 'POST',
        body: formDataToSend
      });

      const duration = Date.now() - startTime;
      console.log(`✅ Response received in ${duration}ms`);
      console.log(`📊 Status: ${response.status} ${response.statusText}`);

      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
        console.log('📦 Response data:', data);
      } else {
        const text = await response.text();
        console.error('❌ Non-JSON response:', text);
        throw new Error('Server returned non-JSON response');
      }

      if (response.ok && data.success) {
        console.log('🎉 SUCCESS! User ID:', data.userId);
        setSuccess(true);
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else {
        console.error('❌ Signup failed:', data.message);
        setError(data.message || 'Signup failed. Please try again.');
      }
    } catch (error) {
      console.error('💥 ERROR:', error);
      console.error('Error type:', error.constructor.name);
      console.error('Error message:', error.message);
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        setError('Cannot connect to server. Please ensure backend is running.');
      } else {
        setError(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
      console.log('=== FORM SUBMISSION ENDED ===');
    }
  };

  const PrivacyPolicyModal = () => (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b">
        <h2 className="text-xl font-bold text-gray-900">Privacy Policy</h2>
        <button
          onClick={() => setShowPrivacyModal(false)}
          className="text-gray-400 hover:text-gray-600 transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-6 overflow-y-auto flex-1 text-sm text-gray-700 leading-relaxed space-y-4">
        <p>
          By registering on our platform, you agree to the collection and use of your personal 
          information as described here.
        </p>

        <p>
          We collect details such as your name, contact information, identification numbers, 
          and any documents you upload, like licenses or certificates, for the purpose of making 
          these details available to other users who may wish to view them in the course of 
          business inquiries.
        </p>

        <p>
          We are committed to protecting your data and will only share it with other registered 
          users as needed for these purposes. We do not use your information to improve our own 
          services beyond facilitating these connections.
        </p>

        <p className="font-medium text-gray-900">
          By checking the privacy policy box, you acknowledge that you have read and understood 
          this policy.
        </p>
      </div>

      {/* Footer */}
      <div className="border-t p-4">
        <button
          onClick={() => setShowPrivacyModal(false)}
          className="w-full py-2 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition"
        >
          I Understand
        </button>
      </div>
    </div>
  </div>
);

  const currencySymbol = getCurrencySymbol(formData.location === 'Others' ? formData.customLocation : formData.location);

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-12 shadow-2xl text-center max-w-md">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Welcome Aboard!</h2>
          <p className="text-gray-600 text-lg">Your account has been created successfully</p>
          <p className="text-sm text-gray-500 mt-2">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Manpower Profile</h1>
          <p className="text-gray-600">Create your professional profile</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="grid md:grid-cols-[280px_1fr]">
            {/* Left Sidebar */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 border-r border-gray-200">
              <div className="text-center mb-6">
                <div className="w-28 h-28 mx-auto mb-3 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg relative">
                  {files.profilePhoto ? (
                    <img src={URL.createObjectURL(files.profilePhoto)} className="w-full h-full rounded-full object-cover" alt="Profile" />
                  ) : (
                    <User className="w-12 h-12 text-white" />
                  )}
                  <label className="absolute bottom-0 right-0 bg-white rounded-full p-1.5 shadow-lg cursor-pointer hover:bg-gray-50 transition">
                    <Camera className="w-4 h-4 text-gray-600" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, 'profilePhoto')}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-xs text-gray-500">Upload Photo</p>
              </div>

              {/* File Uploads */}
              <div className="space-y-3">
                <div>
                  <label className="block cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => handleFileChange(e, 'cv')}
                      className="hidden"
                    />
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 hover:border-teal-500 hover:bg-teal-50 transition text-center">
                      {fileNames.cv ? (
                        <div>
                          <CheckCircle className="w-5 h-5 mx-auto text-teal-600 mb-1" />
                          <p className="text-xs text-gray-700 truncate">{fileNames.cv}</p>
                        </div>
                      ) : (
                        <div>
                          <FileText className="w-6 h-6 mx-auto text-gray-400 mb-1" />
                          <p className="text-xs text-gray-600 font-medium">Upload CV</p>
                        </div>
                      )}
                    </div>
                  </label>
                </div>

                <div>
                  <label className="block cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      multiple
                      onChange={(e) => handleFileChange(e, 'certificates')}
                      className="hidden"
                    />
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 hover:border-teal-500 hover:bg-teal-50 transition text-center">
                      {fileNames.certificates ? (
                        <div>
                          <CheckCircle className="w-5 h-5 mx-auto text-teal-600 mb-1" />
                          <p className="text-xs text-gray-700">{fileNames.certificates}</p>
                        </div>
                      ) : (
                        <div>
                          <Award className="w-6 h-6 mx-auto text-gray-400 mb-1" />
                          <p className="text-xs text-gray-600 font-medium">Certificates</p>
                          <p className="text-xs text-gray-400 mt-0.5">Multiple files</p>
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Main Form */}
            <div className="p-6">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 rounded flex items-start">
                  <div className="flex-1">
                    <p className="text-red-700 text-sm font-medium">{error}</p>
                  </div>
                  <button onClick={() => setError('')} className="text-red-400 hover:text-red-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <form onSubmit={(e) => e.preventDefault()}>
                <div className="space-y-4">
                  {/* Name Fields */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        onKeyDown={handleEnterKeyNavigation}
                        placeholder="John"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        onKeyDown={handleEnterKeyNavigation}
                        placeholder="Doe"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                      />
                    </div>
                  </div>

                  {/* National ID */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      National ID <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...nationalIdInputProps}
                        value={formData.nationalId}
                        onChange={handleNationalIdChange}
                        onKeyDown={handleEnterKeyNavigation}
                        className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Your ID number from your country</p>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onKeyDown={handleEnterKeyNavigation}
                      placeholder="john.doe@example.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        onKeyDown={handleEnterKeyNavigation}
                        placeholder="Min. 6 characters"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Job Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Job Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="jobTitle"
                      value={formData.jobTitle}
                      onChange={handleChange}
                      onKeyDown={handleEnterKeyNavigation}
                      placeholder="e.g., Heavy Equipment Operator"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                    />
                  </div>

                  {/* Availability Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Availability <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, availabilityStatus: 'available', availableFrom: '' }))}
                        className={`px-3 py-2 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                          formData.availabilityStatus === 'available'
                            ? 'border-teal-500 bg-teal-50 text-teal-700'
                            : 'border-gray-300 text-gray-600 hover:border-gray-400'
                        }`}
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">Available</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, availabilityStatus: 'busy' }))}
                        className={`px-3 py-2 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                          formData.availabilityStatus === 'busy'
                            ? 'border-orange-500 bg-orange-50 text-orange-700'
                            : 'border-gray-300 text-gray-600 hover:border-gray-400'
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                        <span className="text-sm font-medium">Busy</span>
                      </button>
                    </div>
                  </div>

                  {/* Available From Date */}
                  {formData.availabilityStatus === 'busy' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Available From <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="availableFrom"
                        value={formData.availableFrom}
                        onChange={handleChange}
                        onKeyDown={handleEnterKeyNavigation}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                      />
                    </div>
                  )}

                  {/* Location Dropdown */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      onKeyDown={handleEnterKeyNavigation}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                    >
                      <option value="">Select location</option>
                      {locationOptions.map(loc => (
                        <option key={loc} value={loc}>{loc}</option>
                      ))}
                    </select>
                  </div>

                  {/* Custom Location Input */}
                  {formData.location === 'Others' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Enter Location <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="customLocation"
                        value={formData.customLocation}
                        onChange={handleChange}
                        onKeyDown={handleEnterKeyNavigation}
                        placeholder="Enter your location"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                      />
                    </div>
                  )}

                  {/* Expected Rate - Dynamic Currency */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Expected Rate</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-lg">
                        {currencySymbol}
                      </span>
                      <input
                        type="text"
                        name="rate"
                        value={formData.rate}
                        onChange={handleChange}
                        onKeyDown={handleEnterKeyNavigation}
                        placeholder="    200/hr, 2000/day, etc."
                        className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Phone Numbers */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Mobile <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...phoneInputProps}
                        name="mobileNumber"
                        value={formData.mobileNumber}
                        onChange={handlePhoneChange}
                        onKeyDown={handleEnterKeyNavigation}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                      />
                      <p className="text-xs text-gray-500 mt-1">10 digits only</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">WhatsApp</label>
                      <input
                        {...phoneInputProps}
                        name="whatsappNumber"
                        value={formData.whatsappNumber}
                        onChange={handlePhoneChange}
                        onKeyDown={handleEnterKeyNavigation}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                      />
                      <p className="text-xs text-gray-500 mt-1">10 digits only</p>
                    </div>
                  </div>

                  {/* About */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      About You
                    </label>
                    <textarea
                      name="profileDescription"
                      value={formData.profileDescription}
                      onChange={handleChange}
                      onKeyDown={handleEnterKeyNavigation}
                      placeholder="Tell us about your experience and skills..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none resize-none transition"
                    />
                  </div>

                  {/* Privacy Policy Checkbox */}
<div className="mt-4">
  <div className="flex items-start gap-2">
    <input
      type="checkbox"
      id="privacyPolicyManpower"
      checked={acceptedPrivacyPolicy}
      onChange={(e) => setAcceptedPrivacyPolicy(e.target.checked)}
      className="mt-1 w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-2 focus:ring-teal-500 cursor-pointer"
    />
    <label htmlFor="privacyPolicyManpower" className="text-sm text-gray-700">
      I accept the{' '}
      <button
        type="button"
        onClick={() => setShowPrivacyModal(true)}
        className="text-teal-600 hover:text-teal-700 font-semibold hover:underline"
      >
        Privacy Policy
      </button>{' '}
      <span className="text-red-500">*</span>
    </label>
  </div>
</div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    onClick={handleSubmit}
                    disabled={loading}
                    className={`w-full py-2.5 px-6 rounded-lg font-semibold transition-all shadow-lg mt-2 ${
                      loading
                        ? 'bg-gray-400 cursor-not-allowed text-white'
                        : 'bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white transform hover:scale-[1.01] hover:shadow-xl'
                    }`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Creating Account...
                      </span>
                    ) : (
                      'Create Account'
                    )}
                  </button>

                  {/* Login Link */}
                  <div className="text-center pt-1">
                    <p className="text-sm text-gray-600">
                      Already have an account?{' '}
                      <a href="/login" className="text-teal-600 hover:text-teal-700 font-semibold">Sign in</a>
                    </p>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
        {/* Privacy Policy Modal */}
      {showPrivacyModal && <PrivacyPolicyModal />}
    </div>
  );
};

export default AccountManpower;