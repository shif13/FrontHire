import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  MapPin, Briefcase, DollarSign, Clock, Building2, Users, Share2,
  Heart, ArrowLeft, Mail, Phone, FileText, Send, Loader, AlertCircle,
  CheckCircle, Award, Calendar
} from 'lucide-react';

const JobDetails = ({ jobId }) => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applicationData, setApplicationData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [applying, setApplying] = useState(false);

  useEffect(() => {
  if (id) {
    fetchJobDetails();
  }
}, [id]);

const fetchJobDetails = async () => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/api/job-search/${id}` 
          );
      const data = await response.json();

      if (data.success) {
        setJob(data.job);
      }
    } catch (error) {
      console.error('Fetch job details error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    
    if (!applicationData.name || !applicationData.email || !applicationData.message) {
      alert('Please fill in all required fields');
      return;
    }

    setApplying(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/inquiry/job`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobId: job.id,
            ...applicationData
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        alert('Application submitted successfully! The company will contact you soon.');
        setShowApplyModal(false);
        setApplicationData({ name: '', email: '', phone: '', message: '' });
      } else {
        alert(data.message || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Apply error:', error);
      alert('Network error. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: job.job_title,
        text: `Check out this job: ${job.job_title} at ${job.company_name}`,
        url: url
      });
    } else {
      navigator.clipboard.writeText(url);
      alert('Job link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="w-12 h-12 text-orange-600 animate-spin" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Job Not Found</h2>
          <p className="text-gray-600 mb-6">This job may have been removed or doesn't exist.</p>
          <button
            onClick={() => window.location.href = '/jobs'}
            className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold"
          >
            Browse All Jobs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Jobs
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Job Header Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-start gap-6 mb-6">
            {job.company_logo && (
              <img
                src={job.company_logo}
                alt={job.company_name}
                className="w-24 h-24 rounded-xl object-cover border border-gray-200"
              />
            )}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.job_title}</h1>
              <p className="text-xl text-gray-700 font-medium mb-4">{job.company_name}</p>
              
              <div className="flex flex-wrap gap-4 text-gray-600 mb-6">
                <span className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  {job.location}
                </span>
                <span className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  {job.job_type}
                </span>
                <span className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  {job.experience_level} level
                </span>
                {job.salary_range && (
                  <span className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    {job.salary_range}
                  </span>
                )}
                <span className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Posted {new Date(job.posted_date).toLocaleDateString()}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowApplyModal(true)}
                  className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 flex items-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Apply Now
                </button>
                <button
                  onClick={handleShare}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                >
                  <Share2 className="w-5 h-5" />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Job Description */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Job Description</h2>
          <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
            {job.description}
          </div>
        </div>

        {/* Requirements */}
        {job.requirements && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Requirements</h2>
            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {job.requirements}
            </div>
          </div>
        )}

        {/* Benefits */}
        {job.benefits && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Benefits</h2>
            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {job.benefits}
            </div>
          </div>
        )}

        {/* Company Info */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">About the Company</h2>
          <div className="flex items-center gap-4 mb-4">
            {job.company_logo && (
              <img
                src={job.company_logo}
                alt={job.company_name}
                className="w-16 h-16 rounded-lg object-cover"
              />
            )}
            <div>
              <h3 className="text-xl font-bold text-gray-900">{job.company_name}</h3>
              {job.company_size && (
                <p className="text-gray-600">{job.company_size} employees</p>
              )}
            </div>
          </div>
          {job.company_location && (
            <p className="text-gray-700">
              <MapPin className="w-4 h-4 inline mr-2" />
              {job.company_location}
            </p>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Apply for this Job</h2>
                <p className="text-orange-100 text-sm mt-1">{job.job_title} at {job.company_name}</p>
              </div>
              <button
                onClick={() => setShowApplyModal(false)}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleApply} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Your Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={applicationData.name}
                  onChange={(e) => setApplicationData({ ...applicationData, name: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={applicationData.email}
                  onChange={(e) => setApplicationData({ ...applicationData, email: e.target.value })}
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  value={applicationData.phone}
                  onChange={(e) => setApplicationData({ ...applicationData, phone: e.target.value })}
                  placeholder="+1234567890"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Cover Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={applicationData.message}
                  onChange={(e) => setApplicationData({ ...applicationData, message: e.target.value })}
                  placeholder="Tell us why you're a great fit for this role..."
                  rows="5"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 disabled:opacity-50"
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;