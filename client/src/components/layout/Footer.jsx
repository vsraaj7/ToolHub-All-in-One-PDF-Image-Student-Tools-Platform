import { Link } from 'react-router-dom';
import { TOOLS, TOOL_CATEGORIES } from '../../utils/constants.js';
import {
  DocumentIcon,
  PhotoIcon,
  AcademicCapIcon,
  HeartIcon
} from '@heroicons/react/24/outline';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerCategories = TOOL_CATEGORIES.slice(0, 2); // Show PDF and Image categories

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="text-xl font-bold text-white">ToolHub</span>
            </Link>
            <p className="text-sm text-gray-400">
              Free online tools for PDF, image processing, and student productivity.
              No registration required.
            </p>
            <div className="flex space-x-4">
              {/* Social icons would go here */}
            </div>
          </div>

          {/* Tools Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Tools</h3>
            <ul className="space-y-3">
              {footerCategories.map((category) => (
                <li key={category.id}>
                  <div className="flex items-center space-x-2 text-sm font-medium text-gray-300 mb-2">
                    {category.id === 'pdf' ? (
                      <DocumentIcon className="w-4 h-4" />
                    ) : (
                      <PhotoIcon className="w-4 h-4" />
                    )}
                    <span>{category.name}</span>
                  </div>
                  <ul className="space-y-1 pl-6">
                    {category.tools.slice(0, 3).map((toolId) => {
                      const tool = TOOLS[toolId];
                      return (
                        <li key={tool.id}>
                          <Link
                            to={tool.route}
                            className="text-sm text-gray-400 hover:text-white transition-colors"
                          >
                            {tool.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
              <li>
                <Link
                  to="/tools"
                  className="text-sm text-primary-400 hover:text-primary-300 font-medium"
                >
                  View all tools →
                </Link>
              </li>
            </ul>
          </div>

          {/* Student Tools */}
          <div>
            <h3 className="text-white font-semibold mb-4">Student Tools</h3>
            <ul className="space-y-2">
              {TOOL_CATEGORIES[2].tools.map((toolId) => {
                const tool = TOOLS[toolId];
                return (
                  <li key={tool.id}>
                    <Link
                      to={tool.route}
                      className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      <AcademicCapIcon className="w-4 h-4" />
                      <span>{tool.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h3 className="text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/pricing" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>

            <div className="mt-6 pt-6 border-t border-gray-800">
              <p className="text-xs text-gray-500">
                Made with <HeartIcon className="w-4 h-4 inline text-red-500" /> by ToolHub
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          © {currentYear} ToolHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
