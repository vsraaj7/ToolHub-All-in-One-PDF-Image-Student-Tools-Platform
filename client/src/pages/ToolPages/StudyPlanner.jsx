import { CalendarDaysIcon } from '@heroicons/react/24/outline';

const StudyPlanner = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarDaysIcon className="w-8 h-8 text-orange-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Study Planner</h1>
          <p className="text-gray-600 text-lg mb-6">
            Plan your subjects, deadlines, and revision schedules.
          </p>
          <p className="text-gray-500">
            This feature is coming soon! We're working on building the study planner.
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudyPlanner;
