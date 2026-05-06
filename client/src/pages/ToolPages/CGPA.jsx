import { useState } from 'react';
import { studentAPI } from '../../services/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { TOOLS } from '../../utils/constants.js';
import { CalculatorIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const CGPA = () => {
  const [subjects, setSubjects] = useState([
    { name: '', credits: '', grade: '' }
  ]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const tool = TOOLS.CGPA_CALCULATOR;

  const addSubject = () => {
    setSubjects([...subjects, { name: '', credits: '', grade: '' }]);
  };

  const removeSubject = (index) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter((_, i) => i !== index));
    } else {
      toast.error('At least one subject is required');
    }
  };

  const updateSubject = (index, field, value) => {
    const newSubjects = [...subjects];
    newSubjects[index][field] = field === 'name' ? value : parseFloat(value) || '';
    setSubjects(newSubjects);
  };

  const handleCalculate = async () => {
    // Validate
    const validSubjects = subjects.filter(s => s.name && s.credits && s.grade);
    if (validSubjects.length === 0) {
      toast.error('Please add at least one subject with complete information');
      return;
    }

    // Check grade range
    for (const s of validSubjects) {
      if (s.grade < 0 || s.grade > 10) {
        toast.error('Grades must be between 0 and 10');
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const res = await studentAPI.calculateCGPA({
        subjects: validSubjects.map(s => ({
          name: s.name,
          credits: parseFloat(s.credits),
          grade: parseFloat(s.grade)
        }))
      });

      setResult(res.data.data);
      toast.success('CGPA calculated!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to calculate CGPA';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubjects([{ name: '', credits: '', grade: '' }]);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-orange-100 rounded-xl">
              <CalculatorIcon className="w-8 h-8 text-orange-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{tool.name}</h1>
              <p className="text-gray-600 mt-2">{tool.description}</p>
              <div className="mt-4">
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                  GPA on 10-point scale
                </span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full ml-2">
                  Credit-weighted calculation
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Enter Subjects</h2>
                <Button
                  onClick={addSubject}
                  variant="outline"
                  size="sm"
                  className="text-sm"
                >
                  <PlusIcon className="w-4 h-4 mr-1" />
                  Add Subject
                </Button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {subjects.map((subject, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div className="md:col-span-2">
                        <label className="label">Subject Name</label>
                        <input
                          type="text"
                          value={subject.name}
                          onChange={(e) => updateSubject(index, 'name', e.target.value)}
                          placeholder="e.g., Mathematics"
                          className="input"
                        />
                      </div>
                      <div>
                        <label className="label">Credits</label>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          value={subject.credits}
                          onChange={(e) => updateSubject(index, 'credits', e.target.value)}
                          placeholder="3"
                          className="input"
                        />
                      </div>
                      <div>
                        <label className="label">Grade (0-10)</label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="10"
                            value={subject.grade}
                            onChange={(e) => updateSubject(index, 'grade', e.target.value)}
                            placeholder="8.5"
                            className="input"
                          />
                          {subjects.length > 1 && (
                            <button
                              onClick={() => removeSubject(index)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex space-x-3">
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
                      Calculate CGPA
                    </>
                  )}
                </Button>
                <Button onClick={handleReset} variant="secondary">
                  Reset
                </Button>
              </div>
            </div>
          </div>

          {/* Result Section */}
          <div className="lg:col-span-1">
            {result ? (
              <div className="bg-white rounded-2xl shadow-sm p-8 sticky top-24 animate-slide-up">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Results</h2>

                <div className="text-center mb-6">
                  <div className="w-24 h-24 gradient-bg rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-4xl font-bold text-white">
                      {result.cgpa}
                    </span>
                  </div>
                  <p className="text-gray-600 font-medium">Your CGPA</p>
                </div>

                <div className="space-y-4 bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Credits</span>
                    <span className="font-semibold text-gray-900">{result.totalCredits}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Subjects</span>
                    <span className="font-semibold text-gray-900">{result.totalSubjects}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-gray-200 pt-3">
                    <span className="text-gray-600">Equivalent %</span>
                    <span className="font-semibold text-gray-900">{result.percentage}%</span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-900">
                    <strong>Formula:</strong> CGPA = Σ(Credits × Grade Points) / Σ Credits
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
                <CalculatorIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  Enter your subjects and grades to calculate CGPA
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

export default CGPA;
