import React, { useState } from 'react';
import { Users, Package, Briefcase, ArrowRight, Search, Home } from 'lucide-react';

const SignUp = () => {
  const [selectedRole, setSelectedRole] = useState(null);

  const roles = [
    {
      id: 'manpower',
      title: 'Freelancer',
      description: 'Find work and showcase your skills',
      icon: Users,
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'equipment',
      title: 'Equipment Supplier',
      description: 'Rent out your equipment',
      icon: Package,
      gradient: 'from-purple-500 to-indigo-500'
    },
    {
      id: 'consultant',
      title: 'Manpower Supplier',
      description: 'Manage multiple freelancer profiles',
      icon: Briefcase,
      gradient: 'from-indigo-600 to-blue-500'
    },

    {
  id: 'job-poster', 
  title: 'Job Feed',
  description: 'Post jobs and hire talent',
  icon: Briefcase,  
  gradient: 'from-orange-500 to-red-500'
}
  ];

  const handleContinue = () => {
    if (selectedRole) {
      window.location.href = `/signup/${selectedRole}`; 
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header - Fully Responsive */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16">
          <div className="flex items-center justify-between h-14 sm:h-16 md:h-18 lg:h-20">
            {/* Logo Section - Responsive */}
            <a href="/" className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 group flex-shrink-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 lg:w-11 lg:h-11 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-all duration-300">
                <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5 md:w-5 md:h-5 lg:w-6 lg:h-6 text-white" />
              </div>
              <span className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Find-Hire
              </span>
            </a>

            {/* Right Section - Home Icon + Login Button */}
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
              {/* Home Icon Button */}
              <a
                href="/"
                className="flex items-center justify-center p-2 sm:p-2.5 md:p-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900 transition-all duration-300 group"
                title="Go to Home"
              >
                <Home className="w-4 h-4 sm:w-5 sm:h-5 md:w-5 md:h-5 lg:w-6 lg:h-6 group-hover:scale-110 transition-transform" />
              </a>

              {/* Login Button - Responsive */}
              <a
                href="/login"
                className="px-3 sm:px-4 md:px-5 lg:px-6 xl:px-8 py-1.5 sm:py-2 md:py-2.5 lg:py-3 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold text-xs sm:text-sm md:text-base shadow hover:shadow-lg transition-all duration-300 hover:scale-105"
              >
                Log In
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative flex items-center justify-center px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8 lg:py-12">
        <div className="w-full max-w-2xl">
          {/* Hero Section - Responsive */}
          <div className="text-center mb-6 sm:mb-8 md:mb-10">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent mb-3 sm:mb-4">
              Welcome to Find-Hire
            </h1>
            <p className="text-gray-600 text-sm sm:text-base md:text-lg lg:text-xl">
              Choose your path and start your journey today
            </p>
          </div>

          {/* Role Cards - Responsive */}
          <div className="bg-white/90 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-200/50 p-4 sm:p-5 md:p-6 mb-6 max-w-md mx-auto">
            <div className="grid gap-2.5 sm:gap-3 mb-4 sm:mb-6">
              {roles.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole === role.id;
                
                return (
                  <button
                    key={role.id}
                    onClick={() => setSelectedRole(role.id)}
                    className={`group relative overflow-hidden text-left p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 ${
                      isSelected
                        ? 'border-transparent shadow-xl scale-[1.02]'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-lg hover:scale-[1.01]'
                    }`}
                  >
                    {isSelected && (
                      <div className={`absolute inset-0 bg-gradient-to-br ${role.gradient} opacity-10`}></div>
                    )}
                    
                    <div className="relative flex items-center gap-2.5 sm:gap-3">
                      <div className={`p-2 sm:p-3 rounded-lg transition-all duration-300 ${
                        isSelected 
                          ? `bg-gradient-to-br ${role.gradient} shadow-lg` 
                          : 'bg-gray-100 group-hover:bg-gray-200'
                      }`}>
                        <Icon className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${
                          isSelected ? 'text-white' : 'text-gray-600'
                        }`} />
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm sm:text-base mb-0.5 text-gray-900">
                          {role.title}
                        </h3>
                        <p className="text-xs text-gray-600">
                          {role.description}
                        </p>
                      </div>
                      
                      <div className={`flex-shrink-0 transition-all duration-300 ${
                        isSelected ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
                      }`}>
                        <div className={`w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-br ${role.gradient} rounded-full flex items-center justify-center shadow-lg`}>
                          <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleContinue}
              disabled={!selectedRole}
              className={`w-full py-2.5 sm:py-3 px-4 sm:px-6 rounded-xl font-semibold text-sm sm:text-base transition-all duration-300 flex items-center justify-center gap-2 ${
                selectedRole
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white shadow-lg hover:shadow-xl transform hover:scale-[1.02]'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              Continue to Sign Up
              <ArrowRight className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform ${selectedRole ? 'group-hover:translate-x-1' : ''}`} />
            </button>

            <div className="mt-4 sm:mt-6 text-center">
              <p className="text-xs sm:text-sm text-gray-600">
                Already have an account?{' '}
                <a href="/login" className="text-teal-600 hover:text-teal-700 font-semibold">
                  Log in
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer - Fully Responsive */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-gray-200/50 py-4 sm:py-5 md:py-6 mt-8 sm:mt-12 md:mt-16">
        <div className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 lg:gap-6">
            
            {/* Left: Logo and Name */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center shadow">
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
              </div>
              <span className="font-semibold text-gray-900 text-sm sm:text-base md:text-lg">Find-Hire.co</span>
            </div>

            {/* Center: Copyright */}
            <div className="text-xs sm:text-sm md:text-base text-gray-500 text-center">
              © 2025 Find-Hire.co. All rights reserved.
            </div>

            {/* Right: Links */}
            <div className="flex items-center gap-3 sm:gap-4 md:gap-6">
              <a href="/terms" className="text-xs sm:text-sm md:text-base text-gray-600 hover:text-gray-900 transition-colors">
                Terms
              </a>
              <a href="/privacy" className="text-xs sm:text-sm md:text-base text-gray-600 hover:text-gray-900 transition-colors">
                Privacy
              </a>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default SignUp;