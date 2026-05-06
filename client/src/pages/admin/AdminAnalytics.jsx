import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { adminAPI } from '../../services/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { formatDate } from '../../utils/constants.js';
import {
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

const AdminAnalytics = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [toolStats, setToolStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
      return;
    }

    loadAnalytics();
    loadToolStats();
  }, [isAdmin, period]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAnalytics({ period });
      setAnalytics(res.data.data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadToolStats = async () => {
    try {
      const res = await adminAPI.getToolStats();
      setToolStats(res.data.data.stats);
    } catch (error) {
      console.error('Failed to load tool stats:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const periodOptions = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600 mt-1">Detailed platform statistics</p>
          </div>

          <div className="flex space-x-2 mt-4 sm:mt-0">
            {periodOptions.map(p => (
              <Button
                key={p.value}
                variant={period === p.value ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setPeriod(p.value)}
              >
                {p.label}
              </Button>
            ))}
          </div>
        </div>

        {analytics && (
          <>
            {/* Daily Stats */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily File Processing</h3>
                {analytics.dailyFiles?.length > 0 ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {analytics.dailyFiles.map((item) => (
                      <div key={item.date} className="flex items-center justify-between text-sm py-2">
                        <span className="text-gray-600">{formatDate(item.date)}</span>
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-gray-900">{item.count} files</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No data available</p>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Registrations</h3>
                {analytics.dailyUsers?.length > 0 ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {analytics.dailyUsers.map((item) => (
                      <div key={item.date} className="flex items-center justify-between text-sm py-2">
                        <span className="text-gray-600">{formatDate(item.date)}</span>
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-green-600">{item.count} users</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No data available</p>
                )}
              </div>
            </div>

            {/* Tool Usage */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Tool Usage Breakdown</h3>
              {analytics.toolUsage?.length > 0 ? (
                <div className="grid md:grid-cols-3 gap-4">
                  {analytics.toolUsage.slice(0, 6).map((tool) => (
                    <div key={tool.toolUsed} className="p-4 bg-gray-50 rounded-lg">
                      <p className="font-medium text-gray-900">{tool.toolUsed}</p>
                      <p className="text-2xl font-bold text-primary-600 mt-1">{tool.count}</p>
                      <p className="text-xs text-gray-500">uses</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No tool usage data available</p>
              )}
            </div>

            {/* Top Users */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Users</h3>
              {analytics.topUsers?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-sm text-gray-500 border-b">
                        <th className="pb-3">User</th>
                        <th className="pb-3">Plan</th>
                        <th className="pb-3">Files</th>
                        <th className="pb-3">Resumes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.topUsers.map((user) => (
                        <tr key={user.id} className="border-b border-gray-100">
                          <td className="py-3">
                            <div>
                              <p className="font-medium text-gray-900">{user.name}</p>
                              <p className="text-xs text-gray-500">{user.email}</p>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className={`px-2 py-1 text-xs rounded ${
                              user.plan === 'PREMIUM'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {user.plan}
                            </span>
                          </td>
                          <td className="py-3">{user._count?.files || 0}</td>
                          <td className="py-3">{user._count?.resumes || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500">No user data available</p>
              )}
            </div>

            {/* Payment Stats */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Success Rate</h3>
              {analytics.paymentStats?.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {analytics.paymentStats.map((stat) => (
                    <div key={stat.status} className={`p-4 rounded-lg ${
                      stat.status === 'COMPLETED' ? 'bg-green-50' : 'bg-red-50'
                    }`}>
                      <p className="text-sm text-gray-600">{stat.status}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
                      <p className="text-xs text-gray-500">
                        {((stat.count / analytics.paymentStats.reduce((sum, s) => sum + s.count, 0)) * 100).toFixed(1)}%
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No payment data available</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminAnalytics;
