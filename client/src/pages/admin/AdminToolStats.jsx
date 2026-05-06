import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { adminAPI } from '../../services/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { TOOL_CATEGORIES } from '../../utils/constants.js';

const AdminToolStats = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
      return;
    }

    loadStats();
  }, [isAdmin]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getToolStats();
      setStats(res.data.data.stats);
    } catch (error) {
      console.error('Failed to load tool stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const total = stats?.reduce((sum, item) => sum + item._count, 0) || 0;

  const getCategory = (toolId) => {
    for (const cat of TOOL_CATEGORIES) {
      if (cat.tools.includes(toolId)) {
        return cat.name;
      }
    }
    return 'Unknown';
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'PDF Tools': return 'bg-blue-100 text-blue-700';
      case 'Image Tools': return 'bg-purple-100 text-purple-700';
      case 'Student Tools': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tool Statistics</h1>
              <p className="text-gray-600 mt-1">Usage breakdown by tool</p>
            </div>
            <Button variant="outline" size="sm" onClick={loadStats}>
              Refresh
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner size="lg" />
            </div>
          ) : stats?.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No tool usage data available yet.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stats
                .sort((a, b) => b._count - a._count)
                .map((item) => {
                  const category = getCategory(item.toolUsed);
                  const percentage = ((item._count / total) * 100).toFixed(1);

                  return (
                    <div key={item.toolUsed} className="p-6 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${getCategoryColor(category)}`}>
                          {category}
                        </span>
                        <span className="text-2xl font-bold text-gray-900">{item._count}</span>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2">{item.toolUsed}</h3>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">{percentage}% of total usage</p>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminToolStats;
