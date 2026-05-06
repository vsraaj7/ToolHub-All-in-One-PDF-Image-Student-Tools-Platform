import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { TOOLS, TOOL_CATEGORIES, PLAN_LIMITS } from '../utils/constants.js';
import { ToolCard } from '../components/ui/ToolCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { toast } from 'react-hot-toast';
import {
  ArrowRightIcon,
  SparklesIcon,
  ShieldCheckIcon,
  BoltIcon,
  DocumentTextIcon,
  PhotoIcon,
  AcademicCapIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

const Home = () => {
  const { isAuthenticated, isPremium, user } = useAuth();
  // Show premium upsell
  const handleToolClick = (toolId) => {
    if (!isAuthenticated) {
      toast('Please sign up to track your usage', {
        icon: '🔐',
        duration: 3000,
      });
      return;
    }

    // Check premium restrictions
    if (isPremium) {
      return true; // Allow
    }

    // Free user - check daily limits (could be checked here)
    // For now, allow with warning
  };

  const featuredTools = TOOL_CATEGORIES.slice(0, 3).flatMap(cat =>
    cat.tools.slice(0, 2).map(id => TOOLS[id])
  );

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 via-white to-blue-50 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Your All-in-One
              <span className="gradient-text block">Tools Platform</span>
            </h1>
            <p className="text-lg lg:text-xl text-gray-600 mb-8 leading-relaxed">
              Free online tools for PDF processing, image manipulation, and student productivity.
              No registration required for basic features.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {isAuthenticated ? (
                <Link to="/tools" className="btn-primary w-full sm:w-auto px-8 py-4 text-lg">
                  Explore Tools
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-primary w-full sm:w-auto px-8 py-4 text-lg">
                    Get Started Free
                  </Link>
                  <Link to="/tools" className="btn-outline w-full sm:w-auto px-8 py-4 text-lg">
                    Browse Tools
                  </Link>
                </>
              )}
              <Link to="/pricing" className="text-primary-600 font-medium hover:text-primary-700 flex items-center space-x-2">
                <span>View Premium Plans</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose ToolHub?
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Built for students, developers, and professionals who need reliable, fast, and free online tools.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: BoltIcon,
                title: 'Lightning Fast',
                description: 'Process files instantly in your browser or on our optimized servers.'
              },
              {
                icon: ShieldCheckIcon,
                title: 'Secure & Private',
                description: 'Your files are automatically deleted after 1 hour. We never store or share your data.'
              },
              {
                icon: SparklesIcon,
                title: 'Free Forever',
                description: 'All basic features are completely free with no hidden charges.'
              },
              {
                icon: CurrencyDollarIcon,
                title: 'Premium Value',
                description: 'Unlock unlimited usage, no watermarks, and advanced features from ₹99/month.'
              }
            ].map((feature, idx) => (
              <div key={idx} className="text-center p-6">
                <div className="w-12 h-12 gradient-bg rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools by Category */}
      {TOOL_CATEGORIES.map((category) => (
        <section key={category.id} className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <category.icon className="w-8 h-8 text-primary-600" />
                <h2 className="text-2xl font-bold text-gray-900">{category.name}</h2>
              </div>
              <Link
                to="/tools"
                className="text-primary-600 font-medium hover:text-primary-700 flex items-center space-x-1"
              >
                <span>View all</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.tools
                .map(toolId => TOOLS[toolId])
                .filter(Boolean)
                .map((tool) => (
                  <ToolCard key={tool.id} toolId={tool.id} />
                ))}
            </div>
          </div>
        </section>
      ))}

      {/* CTA Section */}
      <section className="py-20 gradient-bg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-primary-100 mb-8 text-lg">
            Join thousands of users already using ToolHub for their daily tasks.
            {!isAuthenticated && ' Create a free account today!'}
            {isAuthenticated && !isPremium && ' Upgrade to Premium for unlimited access!'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {!isAuthenticated ? (
              <Link
                to="/register"
                className="bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-colors w-full sm:w-auto"
              >
                Sign Up Free
              </Link>
            ) : !isPremium ? (
              <Link
                to="/pricing"
                className="bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-colors w-full sm:w-auto"
              >
                Upgrade to Premium
              </Link>
            ) : (
              <p className="text-white font-medium">
                ✅ You're a Premium member! Enjoy unlimited access.
              </p>
            )}
            <Link
              to="/tools"
              className="text-white font-medium hover:text-primary-100 flex items-center space-x-2 px-8 py-4"
            >
              <span>Browse All Tools</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Free Limits Info */}
      {!isPremium && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl shadow-lg p-8 lg:p-12">
              <div className="grid lg:grid-cols-2 gap-8 items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Free Plan Limits
                  </h3>
                  <ul className="space-y-3">
                    {Object.entries(PLAN_LIMITS.FREE).map(([key, value]) => {
                      if (key === 'maxFileSize') {
                        return (
                          <li key={key} className="flex items-center text-gray-700">
                            <span className="w-2 h-2 bg-primary-600 rounded-full mr-3"></span>
                            Max file size: {(value / 1024 / 1024).toFixed(0)}MB
                          </li>
                        );
                      }
                      if (key === 'dailyLimit') {
                        return (
                          <li key={key} className="flex items-center text-gray-700">
                            <span className="w-2 h-2 bg-primary-600 rounded-full mr-3"></span>
                            {value} uses per day per tool
                          </li>
                        );
                      }
                      if (key === 'hasWatermark') {
                        return (
                          <li key={key} className="flex items-center text-gray-700">
                            <span className="w-2 h-2 bg-primary-600 rounded-full mr-3"></span>
                            {value ? 'Watermarks on output' : 'No watermarks'}
                          </li>
                        );
                      }
                      if (key === 'showsAds') {
                        return (
                          <li key={key} className="flex items-center text-gray-700">
                            <span className="w-2 h-2 bg-primary-600 rounded-full mr-3"></span>
                            {value ? 'Ads displayed' : 'Ad-free'}
                          </li>
                        );
                      }
                      if (key === 'maxResumes') {
                        return (
                          <li key={key} className="flex items-center text-gray-700">
                            <span className="w-2 h-2 bg-primary-600 rounded-full mr-3"></span>
                            {value === Infinity ? 'Unlimited' : value} saved resumes
                          </li>
                        );
                      }
                      return null;
                    })}
                  </ul>
                </div>
                <div className="text-center lg:text-right">
                  <h4 className="text-xl font-semibold text-gray-900 mb-4">
                    Need more?
                  </h4>
                  <Link to="/pricing" className="btn-primary px-8 py-3 text-lg">
                    Upgrade to Premium
                  </Link>
                  <p className="text-sm text-gray-500 mt-3">
                    Starting at just ₹99/month
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
