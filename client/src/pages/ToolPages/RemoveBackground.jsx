import { useState, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { imageAPI } from '../../services/api.js';
import { FileUpload } from '../../components/tools/FileUpload.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { TOOLS } from '../../utils/constants.js';
import { RectangleGroupIcon, ArrowDownTrayIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const RemoveBackground = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isPremium } = useAuth();

  const tool = TOOLS.REMOVE_BG;
  const maxSizeMB = isPremium ? 100 : 10;

  const handleFilesSelect = useCallback((files) => {
    setFile(files[0]);
    setError(null);
    setResult(null);
  }, []);

  const handleProcess = async () => {
    if (!file) {
      toast.error('Please upload an image');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await imageAPI.removeBackground(file);
      setResult(res.data.data);
      toast.success('Background removed successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove background';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (result?.file?.url) {
      window.open(result.file.url, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-pink-100 rounded-xl">
              <RectangleGroupIcon className="w-8 h-8 text-pink-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{tool.name}</h1>
              <p className="text-gray-600 mt-2">{tool.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                  Max file size: {maxSizeMB}MB
                </span>
                <span className="px-3 py-1 bg-pink-50 text-pink-700 text-sm rounded-full">
                  AI-powered
                </span>
                <span className="px-3 py-1 bg-yellow-50 text-yellow-700 text-sm rounded-full">
                  2 uses/day (free)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Info notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8">
          <div className="flex items-start space-x-3">
            <span className="text-blue-600 text-xl">ℹ️</span>
            <div className="text-sm text-blue-800">
              <p>Uses remove.bg API to AI-extract foreground objects. Best results with clear subjects and contrasting backgrounds.</p>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <FileUpload
            onFilesSelect={handleFilesSelect}
            accept=".jpg,.jpeg,.png,.webp"
            multiple={false}
            maxSize={maxSizeMB * 1024 * 1024}
          >
            {({ isDragging }) => (
              <p className="text-sm text-gray-500 mt-2">
                {isDragging ? 'Drop image here...' : 'Drag and drop an image or click to browse'}
              </p>
            )}
          </FileUpload>

          {file && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <img
                  src={URL.createObjectURL(file)}
                  alt="Preview"
                  className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                />
                <div>
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  onClick={() => setFile(null)}
                  className="ml-auto text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleProcess}
              loading={loading}
              disabled={!file || loading}
              size="lg"
            >
              {loading ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Removing background...
                </>
              ) : (
                <>
                  <RectangleGroupIcon className="w-5 h-5 mr-2" />
                  Remove Background
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Result */}
        {result && (
          <div className="bg-white rounded-2xl shadow-sm p-8 animate-slide-up">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Background Removed Successfully!
              </h3>
              <p className="text-gray-600 mb-6">
                Your image with transparent background is ready.
              </p>

              {/* Preview */}
              <div className="bg-checked-pattern rounded-lg p-6 max-w-sm mx-auto mb-6 border-2 border-dashed border-gray-300">
                <img
                  src={result.file.url}
                  alt="No background"
                  className="w-full rounded-lg"
                />
                <p className="text-xs text-gray-500 mt-2">Transparent PNG</p>
              </div>

              <Button onClick={handleDownload} size="lg" className="btn-primary">
                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                Download PNG with Transparent Background
              </Button>

              <p className="text-sm text-gray-500 mt-4">
                Note: Use the downloaded PNG in applications that support transparency.
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-red-900">Background Removal Failed</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* API not configured notice */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-8">
          <div className="flex items-start space-x-3">
            <ExclamationTriangleIcon className="w-6 h-6 text-yellow-600 mt-0.5" />
            <div className="text-sm text-yellow-800">
              <p className="font-medium">Configuration Required</p>
              <p className="mt-1">
                This tool uses the remove.bg API. Ensure you have set the{' '}
                <code className="bg-yellow-100 px-1 rounded">REMOVE_BG_API_KEY</code>{' '}
                environment variable in your backend .env file.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RemoveBackground;
