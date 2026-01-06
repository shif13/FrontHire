import React, { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, MapPin, Phone, MessageSquare, Building2, Camera, CheckCircle, AlertCircle, X, CreditCard, Shield } from 'lucide-react';
import { 
  formatPhoneInput, 
  handleEnterKeyNavigation, 
  validatePhoneNumber,
  phoneInputProps,
  validateNationalId,
  formatNationalIdInput,
  nationalIdInputProps
} from '../utils/formUtils';

const AccountEquipment = () => {
  const locationOptions = [
    'Saudi Arabia',
    'UAE',
    'India',
    'Singapore',
    'Others'
  ];

  const [formData, setFormData] = useState({
    name: '',
    nationalId: '',
    email: '',
    password: '',
    companyName: '',
    location: '',
    customLocation: '',
    mobileNumber: '',
    whatsappNumber: ''
  });

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [acceptedPrivacyPolicy, setAcceptedPrivacyPolicy] = useState(false);
const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`;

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

  // National ID handler with validation
  const handleNationalIdChange = (e) => {
    const formatted = formatNationalIdInput(e.target.value);
    setFormData(prev => ({ ...prev, nationalId: formatted }));
    if (error) setError('');
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Profile photo must be less than 5MB');
        return;
      }
      setProfilePhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleSubmit = async () => {
    setError('');

    // Determine final location
    const finalLocation = formData.location === 'Others' ? formData.customLocation : formData.location;

    if (!formData.name || !formData.nationalId || !formData.email || !formData.password || 
        !formData.mobileNumber || !formData.location) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.location === 'Others' && !formData.customLocation.trim()) {
      setError('Please enter your location');
      return;
    }

    // National ID validation
    const nationalIdValidation = validateNationalId(formData.nationalId);
    if (!nationalIdValidation.isValid) {
      setError(nationalIdValidation.message);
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

    // Privacy policy validation
    if (!acceptedPrivacyPolicy) {
      setError('You must accept the Privacy Policy to continue');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      
      formDataToSend.append('name', formData.name);
      formDataToSend.append('nationalId', formData.nationalId);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('password', formData.password);
      formDataToSend.append('location', finalLocation);
      formDataToSend.append('mobileNumber', formData.mobileNumber);
      
      if (formData.companyName) {
        formDataToSend.append('companyName', formData.companyName);
      }
      if (formData.whatsappNumber) {
        formDataToSend.append('whatsappNumber', formData.whatsappNumber);
      }
      if (profilePhoto) {
        formDataToSend.append('profilePhoto', profilePhoto);
      }

      const response = await fetch(`${API_BASE}/equipment/signup`, {
        method: 'POST',
        body: formDataToSend
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(true);
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else {
        setError(data.message || 'Signup failed. Please try again.');
      }
    } catch (error) {
      console.error('Signup error:', error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        setError('Cannot connect to server. Please ensure backend is running.');
      } else {
        setError(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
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

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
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
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Equipment Owner Profile</h1>
          <p className="text-gray-600">Create your professional profile</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          {/* Error Message */}
          {error && (
            <div className="m-6 p-4 bg-red-50 border-l-4 border-red-500 rounded flex items-start justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 text-sm font-medium">{error}</p>
              </div>
              <button onClick={() => setError('')} className="text-red-400 hover:text-red-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="p-6">
            {/* Profile Photo Section */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative mb-3">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-white" />
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-white rounded-full p-1.5 cursor-pointer shadow-lg border-2 border-teal-500 hover:bg-teal-50 transition-all">
                  <Camera className="w-4 h-4 text-teal-600" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="text-xs text-gray-500">Upload Photo</p>
            </div>

            {/* Form Fields - Compact Portrait Layout */}
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-4">
                {/* Name & Company Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      onKeyDown={handleEnterKeyNavigation}
                      placeholder="John Doe"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      onKeyDown={handleEnterKeyNavigation}
                      placeholder="Optional"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                </div>

                {/* National ID - NEW FIELD */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    National ID <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CreditCard className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      {...nationalIdInputProps}
                      name="nationalId"
                      value={formData.nationalId}
                      onChange={handleNationalIdChange}
                      onKeyDown={handleEnterKeyNavigation}
                      className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Passport or National ID number</p>
                </div>

                {/* Email & Password Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onKeyDown={handleEnterKeyNavigation}
                      placeholder="john@example.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                    />
                  </div>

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
                        placeholder="Min. 6 chars"
                        className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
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
                </div>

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

                {/* Mobile & WhatsApp Row */}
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
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      WhatsApp
                    </label>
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

                {/* Privacy Policy Checkbox */}
                <div className="mt-4">
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      id="privacyPolicyEquipment"
                      checked={acceptedPrivacyPolicy}
                      onChange={(e) => setAcceptedPrivacyPolicy(e.target.checked)}
                      className="mt-1 w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-2 focus:ring-teal-500 cursor-pointer"
                    />
                    <label htmlFor="privacyPolicyEquipment" className="text-sm text-gray-700">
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
       {/* Privacy Policy Modal */}
      {showPrivacyModal && <PrivacyPolicyModal />}
    </div>
  );
};

export default AccountEquipment;