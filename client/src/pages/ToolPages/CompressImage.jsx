import { useState, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { imageAPI } from '../../services/api.js';
import { FileUpload } from '../../components/tools/FileUpload.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { TOOLS } from '../../utils/constants.js';
import { PhotoIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const CompressImage = () => {
  const [file, setFile] = useState(null);
  const [quality, setQuality] = useState(70);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isPremium } = useAuth();

  const tool = TOOLS.COMPRESS_IMAGE;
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
      const res = await imageAPI.compress(file, quality);
      setResult(res.data.data);
      toast.success('Image compressed successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to compress image';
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

  const originalSize = result?.file?.originalSize || file?.size || 0;
  const compressedSize = result?.file?.size || 0;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <PhotoIcon className="w-8 h-8 text-purple-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{tool.name}</h1>
              <p className="text-gray-600 mt-2">{tool.description}</p>
              <div className="mt-4">
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                  Max file size: {maxSizeMB}MB | Formats: JPG, PNG, WebP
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
                {isDragging ? 'Drop image here...' : 'Drag and drop an image or click to browse'}
              </p>
            )}
          </FileUpload>

          {file && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img
                    src={URL.createObjectURL(file)}
                    alt="Preview"
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div>
                    <p className="font-medium text-gray-900">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      Size: {(file.size / 1024).toFixed(1)} KB | {file.type}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setResult(null);
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          {/* Quality Slider */}
          <div className="mt-6">
            <label className="label">
              Quality: {quality}%
            </label>
            <input
              type="range"
              min="1"
              max="100"
              value={quality}
              onChange={(e) => setQuality(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Smallest file (low quality)</span>
              <span>Best quality (larger file)</span>
            </div>
          </div>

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
                  Compressing...
                </>
              ) : (
                <>
                  <PhotoIcon className="w-5 h-5 mr-2" />
                  Compress Image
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
                Image Compressed Successfully!
              </h3>

              {/* Comparison */}
              <div className="bg-gray-50 rounded-lg p-6 max-w-md mx-auto mb-6">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Original</p>
                    <p className="text-2xl font-bold text-gray-700">
                      {(originalSize / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Compressed</p>
                    <p className="text-2xl font-bold text-green-600">
                      {(compressedSize / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-2xl font-bold text-primary-600">
                    -{result.file.reduction}%
                  </p>
                  <p className="text-sm text-gray-500">Size reduction</p>
                </div>

                {/* Preview */}
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-2">Original</p>
                    {file && (
                      <img
                        src={URL.createObjectURL(file)}
                        alt="Original"
                        className="w-full rounded-lg border border-gray-200"
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-2">Compressed</p>
                    {result?.file?.url && (
                      <img
                        src={result.file.url}
                        alt="Compressed"
                        className="w-full rounded-lg border border-gray-200"
                      />
                    )}
                  </div>
                </div>
              </div>

              <Button onClick={handleDownload} size="lg" className="btn-primary">
                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                Download Compressed Image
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

export default CompressImage;
