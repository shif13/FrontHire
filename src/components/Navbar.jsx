import React, { useState, useEffect } from 'react';
import { Users, Search, Home, Menu, X, User, LogOut, Briefcase } from 'lucide-react';

const Navbar = ({ activeTab = 'home' }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // NEW: Check if user is logged in and their role
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);

  const placeholders = [
    "e.g., 'Electrician', 'Excavator Rental'...",
    "e.g., 'Plumber', 'Crane Operator'...",
    "e.g., 'Welder', 'Forklift Rental'...",
    "e.g., 'Carpenter', 'Bulldozer'..."
  ];

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');
    
    setIsLoggedIn(!!token);
    setUserRole(role);
    
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    // Placeholder rotation interval
    const placeholderInterval = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length);
    }, 3000);

    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(placeholderInterval);
    };
  }, []);

  const handleNavigation = (path) => {
    window.location.href = path;
    setIsMobileMenuOpen(false);
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      window.location.href = `/landing?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  // NEW: Get dashboard route based on user role
  const getDashboardRoute = () => {
    switch(userRole) {
      case 'manpower':
        return '/manpowerdashboard';
      case 'consultant':
        return '/consultantdashboard';
      case 'equipment_owner':
        return '/equipmentdashboard';
      case 'job_poster':
        return '/jobposterdashboard';
      default:
        return '/dashboard';
    }
  };

  // NEW: Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    setIsLoggedIn(false);
    setUserRole(null);
    window.location.href = '/login';
  };

  // ✅ UPDATED: Added Jobs link
  const navItems = [
    { id: 'home', label: 'Home', icon: Home, path: '/' },
    { id: 'manpower', label: 'Find Manpower', icon: Users, path: '/manpower-finder' },
    { id: 'equipment', label: 'Find Equipment', icon: Search, path: '/equipment' },
    { id: 'jobs', label: 'Find Jobs', icon: Briefcase, path: '/jobs' } // ✅ NEW
  ];

  return (
    <>
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm' 
          : 'bg-white/80 backdrop-blur-sm border-b border-gray-200/50'
      }`}>
        <div className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16">
          <div className="flex items-center justify-between h-14 sm:h-16 md:h-18 lg:h-20">
            {/* Logo - Responsive sizing */}
            <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 cursor-pointer flex-shrink-0" onClick={() => handleNavigation('/')}>
              <Search className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 lg:w-9 lg:h-9 text-teal-600" />
              <span className="text-base sm:text-lg md:text-xl lg:text-2xl font-semibold text-gray-900">find-hire.co</span>
            </div>
            
            {/* Desktop Navigation - Visible on large screens */}
            <div className="hidden lg:flex items-center gap-2 xl:gap-4 2xl:gap-6">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeTab;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigation(item.path)}
                    className={`flex items-center gap-2 px-3 xl:px-4 py-2 xl:py-2.5 rounded-lg transition-all ${
                      isActive
                        ? 'text-gray-900 font-medium bg-gray-50'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={18} className="lg:w-5 lg:h-5" />
                    <span className="text-sm xl:text-base font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tablet Navigation - Icons only */}
            <div className="hidden md:flex lg:hidden items-center gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeTab;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigation(item.path)}
                    className={`p-2.5 rounded-lg transition-all ${
                      isActive
                        ? 'text-teal-600 bg-teal-50'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                    title={item.label}
                  >
                    <Icon size={20} />
                  </button>
                );
              })}
            </div>
            
            {/* Auth Buttons - Conditional based on login status */}
            <div className="hidden sm:flex items-center gap-2 md:gap-3 lg:gap-4 flex-shrink-0">
              {isLoggedIn ? (
                // Logged in - Show Dashboard & Logout
                <>
                  <button
                    onClick={() => handleNavigation(getDashboardRoute())}
                    className="flex items-center gap-2 text-gray-700 hover:text-gray-900 px-3 md:px-4 lg:px-5 xl:px-6 py-1.5 md:py-2 lg:py-2.5 rounded-lg font-medium transition-all duration-300 text-sm lg:text-base hover:bg-gray-50"
                  >
                    <User className="w-4 h-4" />
                    <span className="hidden md:inline">My Dashboard</span>
                    <span className="md:hidden">Dashboard</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-gray-700 hover:text-gray-900 px-3 md:px-4 lg:px-5 py-1.5 md:py-2 lg:py-2.5 rounded-lg font-medium transition-all duration-300 text-sm lg:text-base hover:bg-gray-50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden lg:inline">Logout</span>
                  </button>
                </>
              ) : (
                // Not logged in - Show Login & Sign Up
                <>
                  <button
                    onClick={() => handleNavigation('/login')}
                    className="text-gray-700 hover:text-gray-900 px-3 md:px-4 lg:px-5 xl:px-6 py-1.5 md:py-2 lg:py-2.5 rounded-lg font-medium transition-all duration-300 text-sm lg:text-base hover:bg-gray-50"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => handleNavigation('/signup')}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-4 md:px-5 lg:px-6 xl:px-8 py-1.5 md:py-2 lg:py-2.5 rounded-lg font-medium transition-all duration-300 text-sm lg:text-base shadow-sm hover:shadow-md"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black bg-opacity-50" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="absolute top-14 sm:top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeTab;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigation(item.path)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? 'bg-teal-50 text-teal-600 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="text-base">{item.label}</span>
                  </button>
                );
              })}
              
              {/* Mobile Auth Buttons */}
              <div className="pt-4 border-t border-gray-200 space-y-2 sm:hidden">
                {isLoggedIn ? (
                  <>
                    <button
                      onClick={() => handleNavigation(getDashboardRoute())}
                      className="w-full flex items-center justify-center gap-2 text-gray-700 hover:bg-gray-100 px-4 py-3 rounded-lg font-medium transition-all text-base"
                    >
                      <User size={20} />
                      My Dashboard
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 text-gray-700 hover:bg-gray-100 px-4 py-3 rounded-lg font-medium transition-all text-base"
                    >
                      <LogOut size={20} />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleNavigation('/login')}
                      className="w-full text-gray-700 hover:bg-gray-100 px-4 py-3 rounded-lg font-medium transition-all text-base"
                    >
                      Log In
                    </button>
                    <button
                      onClick={() => handleNavigation('/signup')}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white px-4 py-3 rounded-lg font-medium transition-all text-base"
                    >
                      Sign Up
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;