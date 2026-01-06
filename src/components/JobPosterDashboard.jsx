import React, { useState, useEffect } from 'react';
import {
  Briefcase, Plus, Edit, Trash2, Eye, Users, MapPin, DollarSign,
  Clock, CheckCircle, XCircle, Settings, LogOut, Building2, Mail,
  Phone, TrendingUp, AlertCircle, Loader, Calendar, Sparkles
} from 'lucide-react';
import PostJobModal from './PostJobModal';

const JobPosterDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [stats, setStats] = useState({
    totalJobs: 0,
    openJobs: 0,
    totalApplications: 0,
    filledJobs: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/job-poster/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setProfile(data.profile);
        setJobs(data.jobs);
        
        // Calculate stats
        const totalJobs = data.jobs.length;
        const openJobs = data.jobs.filter(j => j.status === 'open').length;
        const filledJobs = data.jobs.filter(j => j.status === 'filled').length;
        const totalApplications = data.jobs.reduce((sum, job) => sum + (job.applications_count || 0), 0);
        
        setStats({
          totalJobs,
          openJobs,
          totalApplications,
          filledJobs
        });
      } else {
        setError(data.message || 'Failed to load dashboard');
      }
    } catch (error) {
      console.error('Dashboard error:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!confirm('Are you sure you want to delete this job?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/job-poster/jobs/${jobId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        fetchDashboardData();
      } else {
        alert(data.message || 'Failed to delete job');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleStatusChange = async (jobId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const job = jobs.find(j => j.id === jobId);
      
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/job-poster/jobs/${jobId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...job,
          status: newStatus
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        fetchDashboardData();
      } else {
        alert(data.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Status update error:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-orange-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              {profile?.company_logo ? (
                <img 
                  src={`${import.meta.env.VITE_BACKEND_URL}${profile.company_logo}`} 
                  alt="Company Logo" 
                  className="w-10 h-10 rounded-lg object-cover"
                />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold text-gray-900">{profile?.company_name}</h1>
                <p className="text-xs text-gray-500">Job Poster Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => window.location.href = '/job-poster/settings'}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-red-50 text-red-600"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 mb-8 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Welcome back, {profile?.name}! 👋</h2>
              <p className="text-orange-100">Manage your job postings and view applications</p>
            </div>
            <button
              onClick={() => setShowNewJobModal(true)}
              className="bg-white text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors flex items-center gap-2 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Post New Job
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Briefcase className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-2xl font-bold text-gray-900">{stats.totalJobs}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-600">Total Jobs</h3>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-2xl font-bold text-gray-900">{stats.openJobs}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-600">Open Jobs</h3>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-2xl font-bold text-gray-900">{stats.totalApplications}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-600">Applications</h3>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <span className="text-2xl font-bold text-gray-900">{stats.filledJobs}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-600">Filled Jobs</h3>
          </div>
        </div>

        {/* Jobs List */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Your Job Postings</h2>
            <span className="text-sm text-gray-500">{jobs.length} jobs</span>
          </div>

          {jobs.length === 0 ? (
            <div className="p-12 text-center">
              <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs posted yet</h3>
              <p className="text-gray-600 mb-6">Start posting jobs to find great talent!</p>
              <button
                onClick={() => setShowNewJobModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600"
              >
                Post Your First Job
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {jobs.map((job) => (
                <div key={job.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{job.job_title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          job.status === 'open' 
                            ? 'bg-green-100 text-green-700' 
                            : job.status === 'closed'
                            ? 'bg-gray-100 text-gray-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {job.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          {job.job_type}
                        </span>
                        {job.salary_range && (
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {job.salary_range}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {job.applications_count || 0} applications
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(job.posted_date).toLocaleDateString()}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600 line-clamp-2">{job.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={job.status}
                        onChange={(e) => handleStatusChange(job.id, e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      >
                        <option value="open">Open</option>
                        <option value="closed">Closed</option>
                        <option value="filled">Filled</option>
                      </select>

                      <button
                        onClick={() => window.location.href = `/job-poster/jobs/${job.id}/applications`}
                        className="p-2 rounded-lg hover:bg-blue-50 text-blue-600"
                        title="View Applications"
                      >
                        <Eye className="w-5 h-5" />
                      </button>

                      <button
                        onClick={() => window.location.href = `/job-poster/jobs/${job.id}/edit`}
                        className="p-2 rounded-lg hover:bg-orange-50 text-orange-600"
                        title="Edit Job"
                      >
                        <Edit className="w-5 h-5" />
                      </button>

                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                        title="Delete Job"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Post Job Modal */}
      <PostJobModal
        isOpen={showNewJobModal}
        onClose={() => setShowNewJobModal(false)}
        onSuccess={fetchDashboardData}
      />
    </div>
  );
};

export default JobPosterDashboard;