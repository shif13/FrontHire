import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, Loader2, Mail, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [status, setStatus] = useState('input'); // input, verifying, success, error
  const [message, setMessage] = useState('');
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [userEmail, setUserEmail] = useState('');
  
  const inputRefs = useRef([]);
  const API_BASE = import.meta.env.VITE_API_URL || 'https://api.find-hire.co:5550';

  useEffect(() => {
    const token = localStorage.getItem('token');
    const email = localStorage.getItem('userEmail');
    
    if (email) {
      setUserEmail(email);
    }
    
    if (!token) {
      navigate('/login');
      return;
    }
    
    inputRefs.current[0]?.focus();
  }, [navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (index === 5 && value) {
      const fullOtp = newOtp.join('');
      if (fullOtp.length === 6) {
        setTimeout(() => verifyOTP(fullOtp), 100);
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      navigator.clipboard.readText().then(text => {
        const digits = text.replace(/\D/g, '').slice(0, 6).split('');
        const newOtp = [...otp];
        digits.forEach((digit, i) => {
          if (i < 6) newOtp[i] = digit;
        });
        setOtp(newOtp);
        
        if (digits.length === 6) {
          inputRefs.current[5]?.focus();
          setTimeout(() => verifyOTP(newOtp.join('')), 100);
        } else {
          inputRefs.current[digits.length]?.focus();
        }
      });
    }
  };

  const verifyOTP = async (otpCode) => {
    if (otpCode.length !== 6) {
      setMessage('Please enter all 6 digits');
      setStatus('error');
      return;
    }

    setLoading(true);
    setStatus('verifying');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_BASE}/api/email-verification/verify-otp`,
        { otp: otpCode },
        { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setStatus('success');
        setMessage('Email verified successfully!');
        setUserData(response.data.user);
        
        localStorage.removeItem('verificationEmail');
        
        setTimeout(() => {
          navigate('/consultantdashboard');
        }, 2000);
      } else {
        setStatus('error');
        setMessage(response.data.message || 'Invalid OTP');
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      setStatus('error');
      
      if (error.response?.status === 400) {
        setMessage(error.response.data.message || 'Invalid or expired OTP');
      } else if (error.response?.status === 401) {
        setMessage('Session expired. Please log in again.');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setMessage('Verification failed. Please try again.');
      }
      
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0 || resending) return;

    setResending(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_BASE}/api/email-verification/send`,
        {},
        { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        setMessage('New OTP sent to your email!');
        setStatus('input');
        setCountdown(60);
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      setMessage('Failed to resend OTP. Please try again.');
      setStatus('error');
    } finally {
      setResending(false);
    }
  };

  const handleManualVerify = () => {
    const fullOtp = otp.join('');
    if (fullOtp.length === 6) {
      verifyOTP(fullOtp);
    } else {
      setMessage('Please enter all 6 digits');
      setStatus('error');
    }
  };

  const maskEmail = (email) => {
    if (!email) return '';
    const [name, domain] = email.split('@');
    const maskedName = name.substring(0, 2) + '***' + name.substring(name.length - 1);
    return `${maskedName}@${domain}`;
  };

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-12 max-w-md w-full text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Email Verified!</h2>
          
          {userData && (
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-teal-900 mb-1">Welcome,</p>
              <p className="text-lg font-semibold text-teal-900">
                {userData.firstName} {userData.lastName}
              </p>
              <p className="text-sm text-teal-700 mt-1">{userData.email}</p>
            </div>
          )}
          
          <p className="text-gray-600 mb-8">
            Your account has been verified successfully! Redirecting to dashboard...
          </p>

          <div className="flex items-center justify-center gap-2 text-teal-600">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Redirecting...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-12 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-teal-600" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Verify Your Email</h2>
          <p className="text-gray-600 text-sm sm:text-base">
            We've sent a 6-digit code to
          </p>
          <p className="text-teal-600 font-semibold mt-1">
            {userEmail ? maskEmail(userEmail) : 'your email'}
          </p>
        </div>

        <div className="mb-6">
          <div className="flex gap-2 justify-center mb-4">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                disabled={loading}
                className={`w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all ${
                  status === 'error' 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-gray-300 focus:border-teal-500'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              />
            ))}
          </div>

          {message && (
            <div className={`p-3 rounded-lg text-sm text-center flex items-center justify-center gap-2 ${
              status === 'error' 
                ? 'bg-red-50 text-red-800 border border-red-200' 
                : 'bg-teal-50 text-teal-800 border border-teal-200'
            }`}>
              {status === 'error' && <AlertCircle className="w-4 h-4" />}
              {message}
            </div>
          )}
        </div>

        <button
          onClick={handleManualVerify}
          disabled={loading || otp.join('').length !== 6}
          className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 text-white py-3.5 rounded-xl font-semibold hover:from-teal-700 hover:to-cyan-700 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed mb-4"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              Verify Email
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>

        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">Didn't receive the code?</p>
          <button
            onClick={handleResendOTP}
            disabled={countdown > 0 || resending}
            className="text-teal-600 font-semibold hover:text-teal-700 disabled:text-gray-400 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2 mx-auto"
          >
            <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
            {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200 text-center">
          <Link
            to="/login"
            className="text-sm text-gray-600 hover:text-teal-600 transition"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;