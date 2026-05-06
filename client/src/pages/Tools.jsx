import { TOOLS, TOOL_CATEGORIES } from '../utils/constants.js';
import { ToolCard } from '../components/ui/ToolCard.jsx';
import { DocumentIcon, PhotoIcon, AcademicCapIcon } from '@heroicons/react/24/outline';

const Tools = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            All Tools
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse our complete collection of free online tools. All tools work directly in your browser.
          </p>
        </div>

        {/* Tools by Category */}
        {TOOL_CATEGORIES.map((category) => (
          <div key={category.id} className="mb-16">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-primary-100 rounded-lg">
                <category.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{category.name}</h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.tools
                .map(toolId => TOOLS[toolId])
                .filter(Boolean)
                .map((tool) => (
                  <div key={tool.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
                    <div className="mb-4">
                      <ToolCard toolId={tool.id} showDescription={false} />
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Category:</span>
                        <span className="font-medium text-gray-700">{category.name}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm mt-1">
                        <span className="text-gray-500">Route:</span>
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">{tool.route}</code>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Tools;
