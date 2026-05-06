import { useState } from 'react';
import { studentAPI } from '../../services/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { TOOLS } from '../../utils/constants.js';
import { CalendarDaysIcon, CalculatorIcon } from '@heroicons/react/24/outline';

const Attendance = () => {
  const [totalClasses, setTotalClasses] = useState('');
  const [attendedClasses, setAttendedClasses] = useState('');
  const [requiredPercentage, setRequiredPercentage] = useState(75);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const tool = TOOLS.ATTENDANCE_CALCULATOR;

  const handleCalculate = async () => {
    if (!totalClasses || !attendedClasses) {
      toast.error('Please fill in both total and attended classes');
      return;
    }

    const total = parseInt(totalClasses);
    const attended = parseInt(attendedClasses);

    if (attended > total) {
      toast.error('Attended classes cannot exceed total classes');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await studentAPI.calculateAttendance({
        totalClasses: total,
        attendedClasses: attended,
        requiredPercentage
      });

      setResult(res.data.data);
      toast.success('Attendance calculated!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to calculate attendance';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTotalClasses('');
    setAttendedClasses('');
    setRequiredPercentage(75);
    setResult(null);
    setError(null);
  };

  const getStatusColor = (status) => {
    return status === 'SAFE' ? 'text-green-600' : 'text-red-600';
  };

  const getStatusBg = (status) => {
    return status === 'SAFE' ? 'bg-green-100' : 'bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-orange-100 rounded-xl">
              <CalendarDaysIcon className="w-8 h-8 text-orange-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{tool.name}</h1>
              <p className="text-gray-600 mt-2">{tool.description}</p>
              <div className="mt-4">
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                  Default requirement: 75%
                </span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full ml-2">
                  Future scenario planning
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Attendance Details</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="label">Total Classes Conducted</label>
                  <input
                    type="number"
                    min="0"
                    value={totalClasses}
                    onChange={(e) => setTotalClasses(e.target.value)}
                    placeholder="e.g., 50"
                    className="input"
                  />
                </div>

                <div>
                  <label className="label">Classes Attended</label>
                  <input
                    type="number"
                    min="0"
                    value={attendedClasses}
                    onChange={(e) => setAttendedClasses(e.target.value)}
                    placeholder="e.g., 45"
                    className="input"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="label">Required Attendance: {requiredPercentage}%</label>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    step="5"
                    value={requiredPercentage}
                    onChange={(e) => setRequiredPercentage(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>50%</span>
                    <span>60%</span>
                    <span>70%</span>
                    <span>75% (common)</span>
                    <span>80%</span>
                    <span>90%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex space-x-3">
                <Button
                  onClick={handleCalculate}
                  loading={loading}
                  size="lg"
                  className="flex-1"
                >
                  {loading ? (
                    <>
                      <Spinner size="sm" className="mr-2" />
                      Calculating...
                    </>
                  ) : (
                    <>
                      <CalculatorIcon className="w-5 h-5 mr-2" />
                      Calculate
                    </>
                  )}
                </Button>
                <Button onClick={handleReset} variant="secondary">
                  Reset
                </Button>
              </div>
            </div>
          </div>

          {/* Visual Preview */}
          <div className="lg:col-span-1">
            {totalClasses && attendedClasses && result ? (
              <div className="bg-white rounded-2xl shadow-sm p-8 sticky top-24 animate-slide-up">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Current Status</h3>

                <div className="text-center mb-8">
                  <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${getStatusBg(result.status)} mb-4`}>
                    <span className={`text-2xl font-bold ${getStatusColor(result.status)}`}>
                      {result.currentPercentage}%
                    </span>
                  </div>
                  <p className="text-gray-600 font-medium">Current Attendance</p>
                </div>

                <div className="space-y-4 bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Required</span>
                    <span className="font-semibold text-gray-900">{requiredPercentage}%</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Classes Attended</span>
                    <span className="font-semibold text-gray-900">{attendedClasses}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Total Classes</span>
                    <span className="font-semibold text-gray-900">{totalClasses}</span>
                  </div>

                  {result.status === 'AT_RISK' && (
                    <div className="p-4 bg-red-50 rounded-lg">
                      <p className="text-sm text-red-800">
                        <strong>⚠️ You need to attend {result.classesNeeded} more class(es)</strong> to reach {requiredPercentage}% attendance.
                      </p>
                    </div>
                  )}

                  {result.status === 'SAFE' && (
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-800">
                        <strong>✅ Safe!</strong> You can miss up to{' '}
                        <span className="font-bold">{result.safeClasses}</span> more class(es) while staying above {requiredPercentage}%.
                      </p>
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="mt-6">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Attendance Progress</span>
                    <span>{result.currentPercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all duration-500 ${
                        result.status === 'SAFE' ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(result.currentPercentage, 100)}%` }}
                    ></div>
                  </div>
                  <div
                    className="absolute mt-1 text-xs"
                    style={{ left: `${Math.min(requiredPercentage, 100)}%`, transform: 'translateX(-50%)' }}
                  >
                    <div className="w-0.5 h-4 bg-primary-600"></div>
                    <div className="text-center text-xs text-primary-600 mt-1">
                      {requiredPercentage}%
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
                <CalculatorIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  Enter attendance details to see your status
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <span className="text-red-600">⚠️</span>
              </div>
              <div>
                <h3 className="font-semibold text-red-900">Calculation Error</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;
