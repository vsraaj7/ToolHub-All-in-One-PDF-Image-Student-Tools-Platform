import { Link } from 'react-router-dom';
import { TOOLS } from '../../utils/constants.js';
import {
  DocumentDuplicateIcon,
  ScissorsIcon,
  ArrowDownTrayIcon,
  PhotoIcon,
  DocumentIcon,
  ArrowsRightLeftIcon,
  ArrowDownIcon,
  RectangleGroupIcon,
  CalculatorIcon,
  CalendarDaysIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const iconMap = {
  DocumentDuplicateIcon,
  ScissorsIcon,
  ArrowDownTrayIcon,
  PhotoIcon,
  DocumentIcon,
  ArrowsRightLeftIcon,
  ArrowDownIcon,
  RectangleGroupIcon,
  CalculatorIcon,
  CalendarDaysIcon,
  DocumentTextIcon
};

const ToolCard = ({ toolId, showDescription = true, className = '' }) => {
  const tool = TOOLS[toolId];
  const IconComponent = iconMap[tool.icon] || DocumentIcon;

  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
    green: 'bg-green-50 text-green-600 hover:bg-green-100',
    purple: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
    pink: 'bg-pink-50 text-pink-600 hover:bg-pink-100',
    orange: 'bg-orange-50 text-orange-600 hover:bg-orange-100',
    indigo: 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
  };

  return (
    <Link
      to={tool.route}
      className={`tool-card block p-6 ${className}`}
    >
      <div className="flex items-start space-x-4">
        <div className={`p-3 rounded-xl ${colorClasses[tool.color] || colorClasses.blue}`}>
          <IconComponent className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {tool.name}
          </h3>
          {showDescription && (
            <p className="text-sm text-gray-600 leading-relaxed">
              {tool.description}
            </p>
          )}
          <div className="mt-3 text-sm text-primary-600 font-medium">
            Try it now →
          </div>
        </div>
      </div>
    </Link>
  );
};

export { ToolCard };
