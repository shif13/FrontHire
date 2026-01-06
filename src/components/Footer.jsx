import React, { useState } from "react";
import { Search, X } from "lucide-react";

const Footer = () => {
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [showTermsOfService, setShowTermsOfService] = useState(false);

  const PrivacyPolicyModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">Privacy Policy</h2>
          <button
            onClick={() => setShowPrivacyPolicy(false)}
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
            By using our platform, you acknowledge that you have read and understood this policy.
          </p>
        </div>

        {/* Footer */}
        <div className="border-t p-4">
          <button
            onClick={() => setShowPrivacyPolicy(false)}
            className="w-full py-2 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );

  const TermsOfServiceModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">Terms of Service</h2>
          <button
            onClick={() => setShowTermsOfService(false)}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 text-sm text-gray-700 leading-relaxed space-y-4">
          <h3 className="font-semibold text-gray-900">1. Acceptance of Terms</h3>
          <p>
            By accessing and using Find-Hire.Co, you accept and agree to be bound by these Terms of Service. 
            If you do not agree to these terms, please do not use our platform.
          </p>

          <h3 className="font-semibold text-gray-900">2. User Accounts</h3>
          <p>
            You are responsible for maintaining the confidentiality of your account credentials and for all 
            activities that occur under your account. You must provide accurate and complete information 
            when creating your account.
          </p>

          <h3 className="font-semibold text-gray-900">3. Platform Purpose</h3>
          <p>
            Find-Hire.Co is a platform that connects manpower professionals, equipment owners, and 
            manpower suppliers. We facilitate connections but are not responsible for the agreements, 
            transactions, or interactions between users.
          </p>

          <h3 className="font-semibold text-gray-900">4. User Responsibilities</h3>
          <p>
            You agree to:
          </p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li>Provide accurate and truthful information in your profile</li>
            <li>Not misrepresent your qualifications, experience, or equipment</li>
            <li>Comply with all applicable laws and regulations</li>
            <li>Respect other users and not engage in harassment or abusive behavior</li>
            <li>Not use the platform for illegal activities</li>
          </ul>

          <h3 className="font-semibold text-gray-900">5. Content Ownership</h3>
          <p>
            You retain ownership of the content you upload (photos, documents, CVs, etc.). By uploading 
            content, you grant Find-Hire.Co a license to display this content to other users for the 
            purpose of facilitating connections.
          </p>

          <h3 className="font-semibold text-gray-900">6. Prohibited Activities</h3>
          <p>
            You may not:
          </p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li>Use the platform for fraudulent purposes</li>
            <li>Spam or harass other users</li>
            <li>Attempt to gain unauthorized access to the platform</li>
            <li>Scrape or collect user data without permission</li>
            <li>Impersonate another person or entity</li>
          </ul>

          <h3 className="font-semibold text-gray-900">7. Limitation of Liability</h3>
          <p>
            Find-Hire.Co is a platform that facilitates connections. We are not responsible for:
          </p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li>The quality, safety, or legality of services or equipment offered by users</li>
            <li>The truth or accuracy of user listings</li>
            <li>The ability of users to complete transactions</li>
            <li>Any damages arising from interactions between users</li>
          </ul>

          <h3 className="font-semibold text-gray-900">8. Termination</h3>
          <p>
            We reserve the right to suspend or terminate your account if you violate these Terms of Service 
            or engage in behavior that we deem harmful to the platform or other users.
          </p>

          <h3 className="font-semibold text-gray-900">9. Changes to Terms</h3>
          <p>
            We may update these Terms of Service from time to time. Continued use of the platform after 
            changes constitutes acceptance of the new terms.
          </p>

          <h3 className="font-semibold text-gray-900">10. Contact</h3>
          <p>
            If you have questions about these Terms of Service, please contact us through our support channels.
          </p>
        </div>

        {/* Footer */}
        <div className="border-t p-4">
          <button
            onClick={() => setShowTermsOfService(false)}
            className="w-full py-2 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <footer className="bg-white border-t border-gray-200 py-6 md:py-8 lg:py-10">
        <div className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16">
          {/* Desktop & Tablet Layout */}
          <div className="hidden sm:flex items-center justify-between flex-wrap gap-4 lg:gap-6">
            {/* Logo & Name */}
            <div className="flex items-center gap-2 lg:gap-2.5">
              <Search className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 text-teal-600" />
              <span className="text-base md:text-lg lg:text-xl font-semibold text-gray-900">
                Find-Hire.Co
              </span>
            </div>

            {/* Copyright */}
            <div className="text-xs md:text-sm lg:text-base text-gray-500 text-center">
              © 2025 Find-Hire.Co. All rights reserved.
            </div>

            {/* Links */}
            <div className="flex items-center gap-4 lg:gap-6">
              <button 
                onClick={() => setShowTermsOfService(true)}
                className="text-xs md:text-sm lg:text-base text-gray-600 hover:text-gray-900 transition-colors"
              >
                Terms of Service
              </button>
              <button 
                onClick={() => setShowPrivacyPolicy(true)}
                className="text-xs md:text-sm lg:text-base text-gray-600 hover:text-gray-900 transition-colors"
              >
                Privacy Policy
              </button>
            </div>
          </div>

          {/* Mobile Layout - Stacked */}
          <div className="flex sm:hidden flex-col items-center gap-4">
            {/* Logo & Name */}
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5 text-teal-600" />
              <span className="text-base font-semibold text-gray-900">
                Find-Hire.Co
              </span>
            </div>

            {/* Links */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowTermsOfService(true)}
                className="text-xs text-gray-600 hover:text-gray-900 transition-colors"
              >
                Terms of Service
              </button>
              <button 
                onClick={() => setShowPrivacyPolicy(true)}
                className="text-xs text-gray-600 hover:text-gray-900 transition-colors"
              >
                Privacy Policy
              </button>
            </div>

            {/* Copyright */}
            <div className="text-xs text-gray-500 text-center">
              © 2025 Find-Hire.Co. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy Policy Modal */}
      {showPrivacyPolicy && <PrivacyPolicyModal />}

      {/* Terms of Service Modal */}
      {showTermsOfService && <TermsOfServiceModal />}
    </>
  );
};

export default Footer;