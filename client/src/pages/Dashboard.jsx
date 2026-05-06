import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { userAPI, paymentAPI, resumeAPI } from '../services/api.js';
import { toast } from 'react-hot-toast';
import { formatDate, formatCurrency, PLAN_LIMITS } from '../utils/constants.js';
import {
  DocumentIcon,
  DocumentTextIcon,
  PhotoIcon,
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  ChevronRightIcon,
  CalendarIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user, isPremium, logout, refreshProfile } = useAuth();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState('overview');
  const [files, setFiles] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [payments, setPayments] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [filesRes, resumesRes, paymentRes, subRes] = await Promise.all([
        userAPI.getFiles({ limit: 10 }),
        resumeAPI.getAll(),
        paymentAPI.getHistory(),
        paymentAPI.getSubscription()
      ]);

      setFiles(filesRes.data.data.files || []);
      setResumes(resumesRes.data.data.resumes || []);
      setPayments(paymentRes.data.data.payments);
      setSubscription(subRes.data.data.subscription);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load some data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: null },
    { id: 'files', label: 'My Files', icon: DocumentIcon },
    { id: 'resumes', label: 'My Resumes', icon: DocumentTextIcon },
    { id: 'subscription', label: 'Subscription', icon: CalendarIcon },
    { id: 'profile', label: 'Profile', icon: null }
  ];

  // Usage stats
  const usageCounts = files.reduce((acc, file) => {
    acc[file.toolUsed] = (acc[file.toolUsed] || 0) + 1;
    return acc;
  }, {});

  const totalSize = files.reduce((sum, file) => sum + (file.fileSize || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              {/* User Info */}
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-primary-600">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <h2 className="font-semibold text-gray-900">{user?.name}</h2>
                <p className="text-sm text-gray-500">{user?.email}</p>
                <div className="mt-2">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                    isPremium
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {isPremium ? 'Premium' : 'Free'}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <nav className="space-y-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                        activeTab === item.id
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {item.icon && <item.icon className="w-5 h-5" />}
                      <span className="font-medium">{item.label}</span>
                      {activeTab === item.id && (
                        <ChevronRightIcon className="w-4 h-4 ml-auto" />
                      )}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="border-t border-gray-100 mt-4 pt-4">
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="w-full text-red-600 hover:bg-red-50"
                >
                  <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm p-8">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="animate-fade-in">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h2>

                  {/* Stats Grid */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <DocumentIcon className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Files Processed</p>
                          <p className="text-2xl font-bold text-gray-900">{files.length}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <DocumentTextIcon className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Resumes Created</p>
                          <p className="text-2xl font-bold text-gray-900">{resumes.length}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          <AcademicCapIcon className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Tools Used</p>
                          <p className="text-2xl font-bold text-gray-900">
                            {Object.keys(usageCounts).length}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                          <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Total Spent</p>
                          <p className="text-2xl font-bold text-gray-900">
                            {payments
                              .filter(p => p.status === 'COMPLETED')
                              .reduce((sum, p) => sum + p.amount, 0)
                              .toFixed(0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {['/merge-pdf', '/compress-image', '/resume-builder', '/cgpa'].map((route) => {
                        const tool = {
                          '/merge-pdf': { name: 'Merge PDF', icon: DocumentIcon },
                          '/compress-image': { name: 'Compress Image', icon: PhotoIcon },
                          '/resume-builder': { name: 'Build Resume', icon: DocumentTextIcon },
                          '/cgpa': { name: 'CGPA Calculator', icon: AcademicCapIcon }
                        }[route];

                        if (!tool) return null;

                        return (
                          <Link
                            key={route}
                            to={route}
                            className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-center"
                          >
                            <tool.icon className="w-8 h-8 mx-auto mb-2 text-primary-600" />
                            <p className="text-sm font-medium text-gray-900">{tool.name}</p>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Recent Files</h3>
                      <button
                        onClick={() => setActiveTab('files')}
                        className="text-sm text-primary-600 hover:text-primary-700"
                      >
                        View all →
                      </button>
                    </div>

                    {files.length > 0 ? (
                      <div className="space-y-3">
                        {files.slice(0, 5).map((file) => (
                          <div key={file.id} className="p-4 bg-gray-50 rounded-lg flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-900">{file.fileName}</p>
                              <p className="text-sm text-gray-500">
                                {formatDate(file.createdAt)} • {(file.fileSize / 1024).toFixed(1)} KB
                              </p>
                            </div>
                            <a
                              href={file.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary-600 hover:text-primary-700"
                            >
                              Download
                            </a>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 py-4">No files processed yet.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Files Tab */}
              {activeTab === 'files' && (
                <div className="animate-fade-in">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">My Files</h2>

                  {files.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="text-left text-sm text-gray-500 border-b">
                            <th className="pb-3">File</th>
                            <th className="pb-3">Tool</th>
                            <th className="pb-3">Size</th>
                            <th className="pb-3">Date</th>
                            <th className="pb-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {files.map((file) => (
                            <tr key={file.id} className="border-b border-gray-100">
                              <td className="py-4">
                                <p className="font-medium text-gray-900">{file.fileName}</p>
                              </td>
                              <td className="py-4">
                                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                                  {file.toolUsed}
                                </span>
                              </td>
                              <td className="py-4 text-gray-600">
                                {(file.fileSize / 1024).toFixed(1)} KB
                              </td>
                              <td className="py-4 text-gray-600">
                                {formatDate(file.createdAt)}
                              </td>
                              <td className="py-4">
                                <a
                                  href={file.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                                >
                                  Download
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {/* Pagination would go here */}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <DocumentIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No files processed yet.</p>
                      <Link to="/tools" className="btn-primary mt-4 inline-block">
                        Start Using Tools
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Resumes Tab */}
              {activeTab === 'resumes' && (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">My Resumes</h2>
                    <Link to="/resume-builder" className="btn-primary">
                      Create New
                    </Link>
                  </div>

                  {resumes.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {resumes.map((resume) => (
                        <div key={resume.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="font-semibold text-gray-900">
                                {resume.resumeData?.personalInfo?.name || 'Untitled Resume'}
                              </h3>
                              <p className="text-sm text-gray-500">
                                {formatDate(resume.createdAt)} • Template: {resume.template}
                              </p>
                            </div>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              isPremium ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {isPremium ? 'Saved' : '1 of 1 used'}
                            </span>
                          </div>

                          {resume.resumePdfUrl && (
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(resume.resumePdfUrl, '_blank')}
                              >
                                Download PDF
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <DocumentTextIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">No resumes created yet.</p>
                      <Link to="/resume-builder" className="btn-primary">
                        Build Your First Resume
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Subscription Tab */}
              {activeTab === 'subscription' && (
                <div className="animate-fade-in">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Subscription</h2>

                  {subscription ? (
                    <div className="space-y-6">
                      <div className={`p-6 rounded-lg ${isPremium ? 'bg-green-50' : 'bg-gray-50'}`}>
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-gray-900">Current Plan</h3>
                            <p className="text-sm text-gray-600">
                              {subscription.plan === 'MONTHLY' ? 'Monthly Premium' : 'Yearly Premium'}
                            </p>
                          </div>
                          <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                            subscription.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {subscription.status}
                          </span>
                        </div>

                        {subscription.currentPeriodEnd && (
                          <p className="text-sm text-gray-600">
                            {subscription.status === 'ACTIVE'
                              ? `Renews on ${formatDate(subscription.currentPeriodEnd)}`
                              : `Expired on ${formatDate(subscription.currentPeriodEnd)}`
                            }
                          </p>
                        )}
                      </div>

                      {isPremium && (
                        <div className="border-t border-gray-200 pt-6">
                          <h4 className="font-semibold text-gray-900 mb-4">Plan Benefits</h4>
                          <ul className="space-y-3">
                            {Object.entries(PLAN_LIMITS.PREMIUM).map(([key, value]) => {
                              if (key === 'maxFileSize') {
                                return (
                                  <li key={key} className="flex items-center text-gray-700">
                                    <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
                                    <span>Max file size: {(value / 1024 / 1024).toFixed(0)}MB</span>
                                  </li>
                                );
                              }
                              if (key === 'dailyLimit') {
                                return (
                                  <li key={key} className="flex items-center text-gray-700">
                                    <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
                                    <span>Unlimited daily usage</span>
                                  </li>
                                );
                              }
                              if (key === 'hasWatermark') {
                                return (
                                  <li key={key} className="flex items-center text-gray-700">
                                    <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
                                    <span>No watermarks</span>
                                  </li>
                                );
                              }
                              if (key === 'showsAds') {
                                return (
                                  <li key={key} className="flex items-center text-gray-700">
                                    <CheckIcon className="w-5 h-5 text-green-500 mr-3" />
                                    <span>Ad-free experience</span>
                                  </li>
                                );
                              }
                              return null;
                            })}
                          </ul>
                        </div>
                      )}

                      <div className="border-t border-gray-200 pt-6">
                        <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                          Cancel Subscription
                        </Button>
                        <p className="text-xs text-gray-500 mt-2">
                          Cancel anytime. You will retain premium benefits until the end of your billing period.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">You are currently on the Free plan.</p>
                      <Link to="/pricing" className="btn-primary">
                        Upgrade to Premium
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="animate-fade-in">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile Settings</h2>

                  <form className="space-y-6">
                    <div>
                      <label className="label">Name</label>
                      <input type="text" value={user?.name || ''} className="input" readOnly />
                    </div>

                    <div>
                      <label className="label">Email</label>
                      <input type="email" value={user?.email || ''} className="input" readOnly />
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <h3 className="font-semibold text-gray-900 mb-4">Change Password</h3>

                      <div className="space-y-4">
                        <div>
                          <label className="label">Current Password</label>
                          <input type="password" className="input" placeholder="Enter current password" />
                        </div>
                        <div>
                          <label className="label">New Password</label>
                          <input type="password" className="input" placeholder="Enter new password (min 8 chars)" />
                        </div>
                      </div>

                      <Button type="button" variant="secondary" className="mt-4">
                        Update Password
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
