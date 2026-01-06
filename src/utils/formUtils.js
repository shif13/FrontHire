// src/utils/formUtils.js
// Shared utilities for all forms

/**
 * Phone number validation
 * Returns validation result with isValid flag and message
 */
export const validatePhoneNumber = (phone) => {
  // Remove all non-digit characters
  const digitsOnly = phone.replace(/\D/g, '');
  
  // Check if it's exactly 10 digits
  if (digitsOnly.length !== 10) {
    return {
      isValid: false,
      message: 'Phone number must be exactly 10 digits'
    };
  }
  
  return {
    isValid: true,
    formatted: digitsOnly
  };
};

/**
 * Format phone input - restrict to 10 digits only
 * Use this in onChange handlers for phone inputs
 */
export const formatPhoneInput = (value) => {
  // Remove all non-digit characters
  const digitsOnly = value.replace(/\D/g, '');
  
  // Limit to 10 digits
  return digitsOnly.slice(0, 10);
};

/**
 * Handle Enter key to move to next input
 * Use this in onKeyDown handlers for all form inputs
 */
export const handleEnterKeyNavigation = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    
    const form = e.target.form;
    if (!form) return;
    
    // Get all focusable inputs in the form
    const inputs = Array.from(form.querySelectorAll(
      'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
    ));
    
    const currentIndex = inputs.indexOf(e.target);
    
    if (currentIndex < inputs.length - 1) {
      // Move to next input
      inputs[currentIndex + 1].focus();
    } else {
      // Last input - submit form
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) {
        submitButton.click();
      }
    }
  }
};

/**
 * Get currency symbol based on location
 * Returns the appropriate currency symbol for the selected country/region
 */
export const getCurrencySymbol = (location) => {
  if (!location) return '﷼'; // Default Saudi Riyal
  
  const locationLower = location.toLowerCase().trim();
  
  // India and related
  if (locationLower.includes('india') || 
      locationLower.includes('indian') ||
      locationLower === 'india') {
    return '₹'; // Indian Rupee
  }
  
  // UAE
  if (locationLower.includes('uae') || 
      locationLower.includes('dubai') || 
      locationLower.includes('abu dhabi') ||
      locationLower.includes('sharjah')) {
    return 'AED'; // UAE Dirham
  }
  
  // Saudi Arabia (default)
  if (locationLower.includes('saudi') || 
      locationLower.includes('riyadh') || 
      locationLower.includes('jeddah') ||
      locationLower.includes('dammam')) {
    return '﷼'; // Saudi Riyal
  }
  
  // Singapore
  if (locationLower.includes('singapore')) {
    return 'S$'; // Singapore Dollar
  }
  
  // Others - No symbol
  if (locationLower === 'others') {
    return '';
  }
  
  // Default to Saudi Riyal for unknown locations
  return '﷼';
};

/**
 * Currency symbol constant - Saudi Riyal (kept for backward compatibility)
 */
export const CURRENCY_SYMBOL = '﷼';

/**
 * Format currency with appropriate symbol based on location
 */
export const formatCurrency = (amount, location) => {
  if (!amount) return '';
  const symbol = getCurrencySymbol(location);
  return symbol ? `${symbol} ${amount}` : amount;
};

/**
 * Standard phone input props
 * Spread these on all phone input elements
 */
export const phoneInputProps = {
  type: 'tel',
  maxLength: 10,
  pattern: '[0-9]{10}',
  inputMode: 'numeric',
  placeholder: '1234567890'
};

/**
 * Validate National ID
 * Flexible validation - allows various lengths and formats
 */
export const validateNationalId = (nationalId) => {
  if (!nationalId || !nationalId.trim()) {
    return {
      isValid: false,
      message: 'National ID is required'
    };
  }

  const trimmed = nationalId.trim();
  
  // Remove all non-alphanumeric characters for validation
  const alphanumeric = trimmed.replace(/[^a-zA-Z0-9]/g, '');
  
  // Must have at least 5 characters
  if (alphanumeric.length < 5) {
    return {
      isValid: false,
      message: 'National ID must be at least 5 characters'
    };
  }
  
  // Must not exceed 30 characters
  if (alphanumeric.length > 30) {
    return {
      isValid: false,
      message: 'National ID must not exceed 30 characters'
    };
  }
  
  return {
    isValid: true,
    formatted: trimmed
  };
};

/**
 * Format National ID input
 * Allows letters, numbers, spaces, hyphens, and slashes
 */
export const formatNationalIdInput = (value) => {
  // Allow alphanumeric, spaces, hyphens, and slashes
  return value.replace(/[^a-zA-Z0-9\s\-\/]/g, '').slice(0, 30);
};

/**
 * National ID input props
 * Spread these on national ID input elements
 */
export const nationalIdInputProps = {
  type: 'text',
  maxLength: 30,
  placeholder: 'Enter your National ID',
  autoComplete: 'off'
};

/**
 * Create enhanced phone input handler
 * Helper to create onChange handlers for phone fields
 */
export const createPhoneInputHandler = (setStateFunction, fieldName) => {
  return (e) => {
    const formatted = formatPhoneInput(e.target.value);
    setStateFunction(prev => ({
      ...prev,
      [fieldName]: formatted
    }));
  };
};

/**
 * Validate all phone numbers in form data before submission
 * Returns object with field names as keys and error messages as values
 */
export const validateFormPhoneNumbers = (formData) => {
  const errors = {};
  
  // Check all common phone number field names
  const phoneFields = ['mobileNumber', 'whatsappNumber', 'contactNumber', 'phone'];
  
  phoneFields.forEach(field => {
    if (formData[field]) {
      const validation = validatePhoneNumber(formData[field]);
      if (!validation.isValid) {
        errors[field] = validation.message;
      }
    }
  });
  
  return errors;
};