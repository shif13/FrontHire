import React, { useState, useEffect } from 'react';
import { Users, Package, Briefcase, ArrowRight, Search, Home, AlertCircle, Eye, EyeOff, Mail, Lock, X, CheckCircle, Key, Loader } from 'lucide-react';

const RoleSelectionLogin = () => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  
  // Forgot Password - Role Selection
  const [forgotPasswordRoles, setForgotPasswordRoles] = useState([]);
  const [selectedForgotRole, setSelectedForgotRole] = useState(null);
  const [showForgotRoleSelection, setShowForgotRoleSelection] = useState(false);
  
  // Reset Password State
  const [showResetForm, setShowResetForm] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [resetData, setResetData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`;

  const roles = [
    {
      id: 'manpower',
      title: 'Freelancer',
      description: 'Access your freelancer account',
      icon: Users,
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'equipment_owner',
      title: 'Equipment Supplier',
      description: 'Manage your equipment listings',
      icon: Package,
      gradient: 'from-purple-500 to-indigo-500'
    },
    {
      id: 'consultant',
      title: 'Manpower Supplier',
      description: 'Manage your freelancer profiles',
      icon: Briefcase,
      gradient: 'from-indigo-600 to-blue-500'
    },

    {
  id: 'job_poster', 
  title: 'Job Poster',
  description: 'Manage job postings and applications',
  icon: Briefcase, 
  gradient: 'from-orange-500 to-red-500'
}

  ];

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setError('');
  };

  const handleContinue = () => {
    if (selectedRole) {
      setShowLoginForm(true);
    }
  };

  const handleBack = () => {
    setShowLoginForm(false);
    setSelectedRole(null);
    setError('');
  };

  // Forgot Password Functions
  const handleRequestResetToken = async (e) => {
    e.preventDefault();
    setForgotError('');

    if (!forgotEmail) {
      setForgotError('Please enter your email address');
      return;
    }

    setForgotLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: forgotEmail,
          role: selectedForgotRole
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (data.requiresRole && data.roles) {
          setForgotPasswordRoles(data.roles);
          setShowForgotRoleSelection(true);
          setForgotLoading(false);
          return;
        }
        
        setShowResetForm(true);
        setShowForgotRoleSelection(false);
        setSelectedForgotRole(null);
        setForgotLoading(false);
      } else {
        setForgotError(data.message || 'Failed to send reset token');
        setForgotLoading(false);
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      setForgotError('Network error. Please try again.');
      setForgotLoading(false);
    }
  };

  const handleSelectForgotRole = (role) => {
    setSelectedForgotRole(role);
  };

  const handleContinueWithForgotRole = async () => {
    if (!selectedForgotRole) {
      setForgotError('Please select an account type');
      return;
    }

    setForgotError('');
    setForgotLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: forgotEmail,
          role: selectedForgotRole
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setShowResetForm(true);
        setShowForgotRoleSelection(false);
        setForgotLoading(false);
      } else {
        setForgotError(data.message || 'Failed to send reset token');
        setForgotLoading(false);
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      setForgotError('Network error. Please try again.');
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');

    if (!resetToken) {
      setResetError('Please enter the token from your email');
      return;
    }

    if (!resetData.password || !resetData.confirmPassword) {
      setResetError('Please fill in all fields');
      return;
    }

    if (resetData.password !== resetData.confirmPassword) {
      setResetError('Passwords do not match');
      return;
    }

    if (resetData.password.length < 6) {
      setResetError('Password must be at least 6 characters long');
      return;
    }

    setResetLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth/reset-password/${resetToken}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: resetData.password,
          confirmPassword: resetData.confirmPassword
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setResetSuccess(true);
        setTimeout(() => {
          handleCloseModal();
        }, 3000);
      } else {
        setResetError(data.message || 'Failed to reset password');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      setResetError('Network error. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowForgotModal(false);
    setShowResetForm(false);
    setResetSuccess(false);
    setForgotEmail('');
    setResetToken('');
    setResetData({ password: '', confirmPassword: '' });
    setForgotError('');
    setResetError('');
    setForgotPasswordRoles([]);
    setSelectedForgotRole(null);
    setShowForgotRoleSelection(false);
  };

  const handleBackFromRoleSelection = () => {
    setShowForgotRoleSelection(false);
    setSelectedForgotRole(null);
    setForgotError('');
  };

  const handleResetDataChange = (e) => {
    const { name, value } = e.target;
    setResetData(prev => ({
      ...prev,
      [name]: value
    }));
    if (resetError) setResetError('');
  };

  // Login Form Component
  const LoginForm = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const roleConfig = roles.find(r => r.id === selectedRole);

    // Remember Me - Load saved email
    useEffect(() => {
      const rememberedEmail = localStorage.getItem('rememberEmail');
      if (rememberedEmail) {
        setFormData(prev => ({ ...prev, email: rememberedEmail }));
        setRememberMe(true);
      }
    }, []);

    // Enter key navigation
    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        
        const inputs = document.querySelectorAll('input[type="email"], input[type="password"]');
        const currentIndex = Array.from(inputs).indexOf(e.target);
        
        if (currentIndex < inputs.length - 1) {
          inputs[currentIndex + 1].focus();
        } else {
          handleSubmit();
        }
      }
    };

    const handleSubmit = async () => {
      if (!formData.email || !formData.password) {
        setError('Please enter both email and password');
        return;
      }

      setError('');
      setLoading(true);

      try {
        // ✅ FIXED - Added backend URL from env
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/login-with-role`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            requestedRole: selectedRole
          })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          // Save to localStorage
          localStorage.setItem('token', data.token);
          localStorage.setItem('userId', data.user.id);
          localStorage.setItem('userRole', data.user.user_type);
          localStorage.setItem('user', JSON.stringify(data.user));

          // Remember Me
          if (rememberMe) {
            localStorage.setItem('rememberEmail', formData.email);
          } else {
            localStorage.removeItem('rememberEmail');
          }

          // Redirect to appropriate dashboard
          const dashboards = {
            manpower: '/manpowerdashboard',
            equipment_owner: '/equipmentdashboard',
            consultant: '/consultantdashboard',
            job_poster: '/jobposterdashboard'
          };
          window.location.href = dashboards[data.user.user_type];
        } else if (data.noAccountForRole) {
          setError(`You don't have a ${roleConfig.title} account. Please create one or select a different account type.`);
        } else {
          setError(data.message || 'Invalid email or password');
        }
      } catch (error) {
        console.error('Login error:', error);
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
          {/* Role Header */}
          <div className="text-center mb-6">
            <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${roleConfig.gradient} flex items-center justify-center mx-auto mb-4`}>
              <roleConfig.icon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {roleConfig.title} Login
            </h1>
            <p className="text-gray-600 text-sm">
              {roleConfig.description}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-600 text-sm">{error}</p>
                {error.includes("don't have") && (
                  <a 
                    href={`/signup?role=${selectedRole}`}
                    className="text-red-700 font-semibold text-sm underline mt-2 inline-block"
                  >
                    Create {roleConfig.title} Account →
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  onKeyDown={handleKeyDown}
                  placeholder="your@email.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  onKeyDown={handleKeyDown}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-teal-600 border-gray-300 rounded" 
                />
                <span className="ml-2 text-gray-700">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-teal-600 hover:text-teal-700 font-medium"
              >
                Forgot password?
              </button>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className={`w-full py-3 rounded-lg font-medium transition-all ${
                loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : `bg-gradient-to-r ${roleConfig.gradient} hover:opacity-90 text-white shadow-md hover:shadow-lg`
              }`}
            >
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={handleBack}
              className="text-gray-600 hover:text-gray-900 font-medium text-sm flex items-center justify-center gap-2 mx-auto"
            >
              ← Back to role selection
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-600">
              Don't have a {roleConfig.title} account?{' '}
              <a href={`/signup?role=${selectedRole}`} className="text-teal-600 hover:text-teal-700 font-semibold">
                Sign up
              </a>
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <a href="/" className="flex items-center gap-2">
              <Search className="w-8 h-8 text-teal-600" />
              <span className="text-xl font-bold text-gray-900">find-hire.co</span>
            </a>
            <a href="/" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <Home className="w-5 h-5" />
              <span className="font-medium">Home</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        {!showLoginForm ? (
          // Role Selection Screen
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome Back
              </h1>
              <p className="text-gray-600">
                Select your account type to continue
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <div className="space-y-3 mb-6">
                {roles.map((role) => {
                  const Icon = role.icon;
                  const isSelected = selectedRole === role.id;
                  
                  return (
                    <button
                      key={role.id}
                      onClick={() => handleRoleSelect(role.id)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all relative ${
                        isSelected
                          ? 'border-transparent shadow-xl scale-[1.02]'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
                      }`}
                    >
                      {isSelected && (
                        <div className={`absolute inset-0 bg-gradient-to-br ${role.gradient} opacity-10 rounded-xl`}></div>
                      )}
                      
                      <div className="relative flex items-center gap-3">
                        <div className={`p-3 rounded-lg ${
                          isSelected 
                            ? `bg-gradient-to-br ${role.gradient}` 
                            : 'bg-gray-100'
                        }`}>
                          <Icon className={`w-6 h-6 ${
                            isSelected ? 'text-white' : 'text-gray-600'
                          }`} />
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="font-semibold text-base text-gray-900">
                            {role.title}
                          </h3>
                          <p className="text-xs text-gray-600">
                            {role.description}
                          </p>
                        </div>
                        
                        {isSelected && (
                          <div className={`w-6 h-6 bg-gradient-to-br ${role.gradient} rounded-full flex items-center justify-center`}>
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleContinue}
                disabled={!selectedRole}
                className={`w-full py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                  selectedRole
                    ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-md hover:shadow-lg'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Continue to Login
                <ArrowRight className="w-5 h-5" />
              </button>

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600">
                  Don't have an account?{' '}
                  <a href="/signup" className="text-teal-600 hover:text-teal-700 font-semibold">
                    Sign up
                  </a>
                </p>
              </div>
            </div>
          </div>
        ) : (
          // Login Form
          <LoginForm />
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          © 2025 Find-Hire.Co. All rights reserved.
        </div>
      </footer>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative animate-scale-in">
            {!resetSuccess && (
              <button
                onClick={handleCloseModal}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            )}

            <div className="text-center mb-6">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                resetSuccess ? 'bg-green-100' : 'bg-teal-100'
              }`}>
                {resetSuccess ? (
                  <CheckCircle className="w-8 h-8 text-green-600" />
                ) : (
                  <Key className="w-8 h-8 text-teal-600" />
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {resetSuccess ? 'Password Reset Successful!' : 'Reset Your Password'}
              </h2>
              <p className="text-gray-600 text-sm">
                {resetSuccess 
                  ? 'You can now log in with your new password'
                  : showResetForm 
                    ? 'Check your email for the reset token'
                    : showForgotRoleSelection
                      ? 'Select which account to reset'
                      : 'Enter your email to receive a reset token'
                }
              </p>
            </div>

            {resetSuccess ? (
              <div className="text-center py-4">
                <button
                  onClick={handleCloseModal}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
                >
                  Go to Login
                </button>
              </div>
            ) : showForgotRoleSelection ? (
              <div>
                {forgotError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 mb-4">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-red-600 text-sm">{forgotError}</p>
                  </div>
                )}

                <div className="space-y-3 mb-6">
                  {forgotPasswordRoles.map((role) => {
                    const config = roles.find(r => r.id === role);
                    const Icon = config.icon;
                    const isSelected = selectedForgotRole === role;
                    
                    return (
                      <button
                        key={role}
                        onClick={() => handleSelectForgotRole(role)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all relative ${
                          isSelected
                            ? 'border-transparent shadow-xl scale-[1.02]'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
                        }`}
                      >
                        {isSelected && (
                          <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-10 rounded-xl`}></div>
                        )}
                        
                        <div className="relative flex items-center gap-3">
                          <div className={`p-3 rounded-lg ${
                            isSelected 
                              ? `bg-gradient-to-br ${config.gradient}` 
                              : 'bg-gray-100'
                          }`}>
                            <Icon className={`w-6 h-6 ${
                              isSelected ? 'text-white' : 'text-gray-600'
                            }`} />
                          </div>
                          
                          <div className="flex-1">
                            <h3 className="font-semibold text-base text-gray-900">
                              {config.title}
                            </h3>
                          </div>
                          
                          {isSelected && (
                            <div className={`w-6 h-6 bg-gradient-to-br ${config.gradient} rounded-full flex items-center justify-center`}>
                              <CheckCircle className="w-4 h-4 text-white" />
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={handleContinueWithForgotRole}
                  disabled={!selectedForgotRole || forgotLoading}
                  className={`w-full py-3 rounded-lg font-medium transition-all duration-200 mb-3 ${
                    selectedForgotRole && !forgotLoading
                      ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-md hover:shadow-lg'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {forgotLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader className="w-5 h-5 animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    'Continue'
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBackFromRoleSelection}
                  className="w-full py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200"
                >
                  Back
                </button>
              </div>
            ) : !showResetForm ? (
              <div className="space-y-4">
                {forgotError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-red-600 text-sm">{forgotError}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleRequestResetToken(e)}
                      placeholder="m@example.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>

                <button
                  onClick={handleRequestResetToken}
                  disabled={forgotLoading}
                  className={`w-full py-3 rounded-lg font-medium transition-all duration-200 ${
                    forgotLoading
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : 'bg-teal-600 hover:bg-teal-700 text-white shadow-md hover:shadow-lg'
                  }`}
                >
                  {forgotLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader className="w-5 h-5 animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    'Send Reset Token'
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                  <p className="text-green-800 text-sm">
                    ✓ Reset token sent to <strong>{forgotEmail}</strong>
                  </p>
                </div>

                {resetError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-red-600 text-sm">{resetError}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reset Token (from email)
                  </label>
                  <input
                    type="text"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Enter the token from your email"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showResetPassword ? "text" : "password"}
                      name="password"
                      value={resetData.password}
                      onChange={handleResetDataChange}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword(!showResetPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showResetPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showResetConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={resetData.confirmPassword}
                      onChange={handleResetDataChange}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showResetConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-xs text-blue-800">
                    • Password must be at least 6 characters long<br/>
                    • Both passwords must match
                  </p>
                </div>

                <button
                  onClick={handleResetPassword}
                  disabled={resetLoading}
                  className={`w-full py-3 rounded-lg font-medium transition-all duration-200 ${
                    resetLoading
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : 'bg-teal-600 hover:bg-teal-700 text-white shadow-md hover:shadow-lg'
                  }`}
                >
                  {resetLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader className="w-5 h-5 animate-spin" />
                      Resetting Password...
                    </span>
                  ) : (
                    'Reset Password'
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowResetForm(false)}
                  className="w-full py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200"
                >
                  Back
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default RoleSelectionLogin;