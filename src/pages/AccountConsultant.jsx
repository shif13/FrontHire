import { useState, useRef } from 'react';
import { Upload, User, Mail, Lock, MapPin, Phone, Building2, Eye, EyeOff, Loader2, CheckCircle2, ArrowRight, Sparkles, Camera, X, CreditCard, Shield } from 'lucide-react';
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

const AccountConsultant = () => {
  const locationOptions = [
    'Saudi Arabia',
    'UAE',
    'India',
    'Singapore',
    'Others'
  ];

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [acceptedPrivacyPolicy, setAcceptedPrivacyPolicy] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    nationalId: '',
    email: '',
    password: '',
    confirmPassword: '',
    location: '',
    customLocation: '',
    mobileNumber: '',
    whatsappNumber: '',
    companyName: ''
  });

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`;

  // Get currency symbol based on selected location
  const currencySymbol = getCurrencySymbol(
    formData.location === 'Others' ? formData.customLocation : formData.location
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  // Phone number handler with validation
  const handlePhoneChange = (e) => {
    const { name, value } = e.target;
    const formatted = formatPhoneInput(value);
    setFormData(prev => ({ ...prev, [name]: formatted }));
    setError('');
  };

  // National ID handler with validation
  const handleNationalIdChange = (e) => {
    const formatted = formatNationalIdInput(e.target.value);
    setFormData(prev => ({ ...prev, nationalId: formatted }));
    setError('');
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

  const validateForm = () => {
    if (!formData.name.trim()) return 'Full name is required';
    
    // National ID validation
    const nationalIdValidation = validateNationalId(formData.nationalId);
    if (!nationalIdValidation.isValid) return nationalIdValidation.message;
    
    if (!formData.email.trim()) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return 'Invalid email format';
    if (!formData.password) return 'Password is required';
    if (formData.password.length < 6) return 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) return 'Passwords do not match';
    if (!formData.mobileNumber.trim()) return 'Mobile number is required';
    
    // Phone validation
    const mobileValidation = validatePhoneNumber(formData.mobileNumber);
    if (!mobileValidation.isValid) return mobileValidation.message;
    
    if (formData.whatsappNumber) {
      const whatsappValidation = validatePhoneNumber(formData.whatsappNumber);
      if (!whatsappValidation.isValid) return `WhatsApp ${whatsappValidation.message}`;
    }
    
    if (!formData.location.trim()) return 'Location is required';
if (formData.location === 'Others' && !formData.customLocation.trim()) return 'Please enter your location';
if (!acceptedPrivacyPolicy) return 'You must accept the Privacy Policy to continue';
return null;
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      
      // Determine final location
      const finalLocation = formData.location === 'Others' ? formData.customLocation : formData.location;
      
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

      const response = await fetch(`${API_BASE}/consultant/signup`, {
        method: 'POST',
        body: formDataToSend
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(true);
        setTimeout(() => {
          window.location.href = '/login';
        }, 3000);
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

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center border border-teal-100">
          <div className="mb-6">
            <CheckCircle2 className="w-20 h-20 text-teal-600 mx-auto animate-bounce" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Account Created!</h2>
          <p className="text-gray-600 mb-2">Please check your email to verify your account.</p>
          <p className="text-sm text-gray-500">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
            Manpower Supplier Profile
          </h1>
          <p className="text-gray-600">Create your professional profile</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-teal-100">
          <form onSubmit={handleSubmit} className="p-6">
            {/* Error Message */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 rounded flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <p className="text-red-700 text-sm font-medium">{error}</p>
                  </div>
                </div>
                <button onClick={() => setError('')} className="text-red-400 hover:text-red-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Profile Photo */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center overflow-hidden shadow-lg transition-transform group-hover:scale-105">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-white" />
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-white text-teal-600 p-1.5 rounded-full cursor-pointer hover:bg-teal-50 transition shadow-lg border-2 border-teal-500">
                  <Camera className="w-4 h-4" />
                  <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-3">Upload Photo</p>
            </div>

            {/* Form Grid - Compact Layout */}
            <div className="space-y-4">
              
              {/* Form Grid - Side by Side for Name + National ID */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  {/* Name Input */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      Full Name <span className="text-red-500">*</span>
    </label>
    <input
      type="text"
      name="name"
      value={formData.name}
      onChange={handleChange}
      onKeyDown={handleEnterKeyNavigation}
      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
      placeholder="John Doe"
      autoFocus
    />
  </div>

  {/* National ID Input */}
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
        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
      />
    </div>
    <p className="text-xs text-gray-500 mt-1">Government-issued ID number</p>
  </div>
</div>


    {/* Email - Full Width */}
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
    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
    placeholder="john@example.com"
  />
</div>

{/* Password + Confirm Password - Side by Side */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
  {/* Password */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      Password <span className="text-red-500">*</span>
    </label>
    <div className="relative">
      <input
        type={showPassword ? 'text' : 'password'}
        name="password"
        value={formData.password}
        onChange={handleChange}
        onKeyDown={handleEnterKeyNavigation}
        className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
        placeholder="Min. 6 chars"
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

  {/* Confirm Password */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      Confirm Password <span className="text-red-500">*</span>
    </label>
    <input
      type={showPassword ? 'text' : 'password'}
      name="confirmPassword"
      value={formData.confirmPassword}
      onChange={handleChange}
      onKeyDown={handleEnterKeyNavigation}
      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
      placeholder="Re-enter password"
    />
  </div>
</div>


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
                {currencySymbol && (
                  <p className="text-xs text-teal-600 mt-1 font-medium">
                    Currency: {currencySymbol}
                  </p>
                )}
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                    placeholder="Enter your location"
                  />
                  <p className="text-xs text-gray-500 mt-1">No currency symbol for custom location</p>
                </div>
              )}

              {/* Company Name */}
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
                  placeholder="Optional"
                />
              </div>
            </div>

{/* Privacy Policy Checkbox */}
<div className="mt-5">
  <div className="flex items-start gap-2">
    <input
      type="checkbox"
      id="privacyPolicy"
      checked={acceptedPrivacyPolicy}
      onChange={(e) => setAcceptedPrivacyPolicy(e.target.checked)}
      className="mt-1 w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-2 focus:ring-teal-500 cursor-pointer"
    />
    <label htmlFor="privacyPolicy" className="text-sm text-gray-700">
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

            {/* Info Box */}
            <div className="mt-5 bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-200 rounded-xl p-4">
              <h3 className="font-semibold text-teal-900 mb-2 flex items-center gap-2 text-sm">
                <Sparkles className="w-4 h-4" />
                Supplier Benefits
              </h3>
              <ul className="text-xs text-teal-800 space-y-1.5">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>Create unlimited freelancer profiles</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>Manage team availability in real-time</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>Receive all inquiries centrally</span>
                </li>
              </ul>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full mt-5 py-2.5 px-6 rounded-lg font-semibold transition-all shadow-lg ${
                loading
                  ? 'bg-gray-400 cursor-not-allowed text-white'
                  : 'bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white transform hover:scale-[1.01] hover:shadow-xl'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Account...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Create Account
                  <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </button>

            {/* Login Link */}
            <p className="text-center text-gray-600 text-sm mt-4">
              Already have an account?{' '}
              <a href="/login" className="text-teal-600 hover:text-teal-700 font-semibold hover:underline">
                Log in
              </a>
            </p>
          </form>
        </div>
      </div>
          {showPrivacyModal && <PrivacyPolicyModal />}
    </div>
  );
};

export default AccountConsultant;