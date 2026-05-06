import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { adminAPI } from '../../services/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { formatDate, formatCurrency } from '../../utils/constants.js';
import {
  UsersIcon,
  DocumentIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';

const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
      return;
    }

    loadStats();
  }, [isAdmin, navigate]);

  const loadStats = async () => {
    try {
      const res = await adminAPI.getStats();
      setStats(res.data.data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: UsersIcon,
      color: 'blue',
      change: `+${stats?.recentUsers || 0} this week`
    },
    {
      title: 'Files Processed',
      value: stats?.totalFiles || 0,
      icon: DocumentIcon,
      color: 'green',
      change: 'Total all time'
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue || 0),
      icon: CurrencyDollarIcon,
      color: 'purple',
      change: `${stats?.activeSubscriptions || 0} active subscriptions`
    },
    {
      title: 'Active Subscriptions',
      value: stats?.activeSubscriptions || 0,
      icon: CheckCircleIcon,
      color: 'yellow',
      change: 'Paying users'
    }
  ];

  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    yellow: 'bg-yellow-100 text-yellow-600'
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Overview of platform metrics</p>
          </div>
          <Button variant="outline" onClick={loadStats} size="sm">
            Refresh
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat) => (
            <div key={stat.title} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-lg ${colorClasses[stat.color]}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <span className="text-sm text-green-600 flex items-center font-medium">
                  <ArrowUpIcon className="w-4 h-4 mr-1" />
                  {stat.change}
                </span>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-gray-600 text-sm">{stat.title}</p>
            </div>
          ))}
        </div>

        {/* Quick Links */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {[
            { title: 'Manage Users', desc: 'View, edit, delete users', route: '/admin/users', count: stats?.totalUsers },
            { title: 'Manage Files', desc: 'View and delete processed files', route: '/admin/files', count: stats?.totalFiles },
            { title: 'Payments', desc: 'View payment records', route: '/admin/payments', count: stats?.totalPayments },
            { title: 'Analytics', desc: 'Detailed statistics', route: '/admin/analytics', count: null },
            { title: 'Tool Stats', desc: 'Usage by tool', route: '/admin/tool-stats', count: null },
            { title: 'Cleanup', desc: 'Trigger manual cleanup', route: '/admin/cleanup', count: null }
          ].map((link) => (
            <Link
              key={link.title}
              to={link.route}
              className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow group"
            >
              <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-primary-600">
                {link.title}
              </h3>
              <p className="text-sm text-gray-600 mb-3">{link.desc}</p>
              {link.count !== null && (
                <span className="text-2xl font-bold text-gray-900">{link.count}</span>
              )}
            </Link>
          ))}
        </div>

        {/* Recent Activity Placeholder */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Stats</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Resumes</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalResumes || 0}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.totalUsers > 0
                  ? ((stats?.totalPayments / stats?.totalUsers) * 100).toFixed(1)
                  : '0'}%
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Avg. Revenue/User</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.totalUsers > 0
                  ? formatCurrency(stats?.totalRevenue / stats?.totalUsers)
                  : '₹0'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
