import { useState, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { imageAPI } from '../../services/api.js';
import { FileUpload } from '../../components/tools/FileUpload.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { TOOLS } from '../../utils/constants.js';
import { ArrowsRightLeftIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const ConvertImage = () => {
  const [file, setFile] = useState(null);
  const [targetFormat, setTargetFormat] = useState('jpg');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isPremium } = useAuth();

  const tool = TOOLS.CONVERT_IMAGE;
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

    // Determine target format based on source
    const isJpg = file.type === 'image/jpeg' || file.type === 'image/jpg';
    const target = isJpg ? 'png' : 'jpg';

    setLoading(true);
    setError(null);

    try {
      const res = await imageAPI.convert(file, target);
      setResult(res.data.data);
      setTargetFormat(target);
      toast.success(`Image converted to ${target.toUpperCase()}!`);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to convert image';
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

  const getSourceFormatName = () => {
    if (!file) return '';
    if (file.type === 'image/jpeg' || file.type === 'image/jpg') return 'JPG';
    if (file.type === 'image/png') return 'PNG';
    if (file.type === 'image/webp') return 'WebP';
    return file.type.split('/')[1].toUpperCase();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <ArrowsRightLeftIcon className="w-8 h-8 text-purple-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{tool.name}</h1>
              <p className="text-gray-600 mt-2">{tool.description}</p>
              <div className="mt-4">
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                  Converts between JPG and PNG formats
                </span>
              </div>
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
                {isDragging ? 'Drop image here...' : 'Drag and drop a JPG or PNG image'}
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
                    {getSourceFormatName()} • {(file.size / 1024).toFixed(1)} KB
                  </p>
                  <p className="text-sm text-primary-600 font-medium mt-1">
                    → Will convert to {targetFormat.toUpperCase()}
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
                  Converting...
                </>
              ) : (
                <>
                  <ArrowsRightLeftIcon className="w-5 h-5 mr-2" />
                  Convert to {file ? (getSourceFormatName() === 'JPG' ? 'PNG' : 'JPG') : '...'}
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
                Image Converted Successfully!
              </h3>
              <p className="text-gray-600 mb-6">
                Your converted image is ready.
              </p>

              {/* Preview */}
              <div className="bg-gray-50 rounded-lg p-6 max-w-sm mx-auto mb-6">
                <img
                  src={result.file.url}
                  alt="Converted"
                  className="w-full rounded-lg border border-gray-200 mb-4"
                />
                <p className="text-sm text-gray-600">
                  Format: {result.file.format.toUpperCase()} • {(result.file.size / 1024).toFixed(1)} KB
                </p>
              </div>

              <Button onClick={handleDownload} size="lg" className="btn-primary">
                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                Download {targetFormat.toUpperCase()}
              </Button>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <span className="text-red-600">⚠️</span>
              </div>
              <div>
                <h3 className="font-semibold text-red-900">Something went wrong</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConvertImage;
