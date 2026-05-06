import { useState, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { imageAPI } from '../../services/api.js';
import { FileUpload } from '../../components/tools/FileUpload.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { TOOLS } from '../../utils/constants.js';
import { ArrowsPointingOutIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const ResizeImage = () => {
  const [file, setFile] = useState(null);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [fit, setFit] = useState('inside');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isPremium } = useAuth();

  const tool = TOOLS.RESIZE_IMAGE;
  const maxSizeMB = isPremium ? 100 : 10;

  const handleFilesSelect = useCallback((files) => {
    setFile(files[0]);
    setError(null);
    setResult(null);

    // Auto-detect dimensions from image
    const img = new Image();
    img.onload = () => {
      setWidth(String(img.width));
      setHeight(String(img.height));
    };
    img.src = URL.createObjectURL(files[0]);
  }, []);

  const handleProcess = async () => {
    if (!file) {
      toast.error('Please upload an image');
      return;
    }

    if (!width && !height) {
      toast.error('Please specify at least width or height');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await imageAPI.resize(file, width, height, fit);
      setResult(res.data.data);
      toast.success('Image resized successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resize image';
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

  const applyPreset = (presetWidth, presetHeight) => {
    setWidth(presetWidth);
    setHeight(presetHeight);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <ArrowsPointingOutIcon className="w-8 h-8 text-purple-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{tool.name}</h1>
              <p className="text-gray-600 mt-2">{tool.description}</p>
              <div className="mt-4">
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                  Max file size: {maxSizeMB}MB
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
              </div>
            </div>
          )}

          {/* Dimensions */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <label className="label">Width (px)</label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                placeholder="Auto"
                className="input"
                min="1"
              />
            </div>
            <div>
              <label className="label">Height (px)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="Auto"
                className="input"
                min="1"
              />
            </div>
          </div>

          {/* Fit mode */}
          <div className="mt-4">
            <label className="label">Resize Mode</label>
            <div className="flex space-x-3">
              {[
                { value: 'inside', label: 'Fit inside' },
                { value: 'cover', label: 'Cover' },
                { value: 'fill', label: 'Stretch' }
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFit(option.value)}
                  className={`px-3 py-2 text-sm rounded-lg border ${
                    fit === option.value
                      ? 'border-primary-600 bg-primary-50 text-primary-600'
                      : 'border-gray-300 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {fit === 'inside' && 'Resize to fit within dimensions while preserving aspect ratio'}
              {fit === 'cover' && 'Resize to fill dimensions, may crop image'}
              {fit === 'fill' && 'Resize to exact dimensions, may distort image'}
            </p>
          </div>

          {/* Quick presets */}
          <div className="mt-6">
            <label className="label">Quick Presets</label>
            <div className="flex flex-wrap gap-2">
              {[
                { w: 800, h: 600, label: '800×600' },
                { w: 1024, h: 768, label: '1024×768' },
                { w: 1920, h: 1080, label: '1920×1080 (FHD)' },
                { w: 2560, h: 1440, label: '2560×1440 (2K)' },
                { w: 3840, h: 2160, label: '3840×2160 (4K)' }
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.w, preset.h)}
                  className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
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
                  Resizing...
                </>
              ) : (
                <>
                  <ArrowsPointingOutIcon className="w-5 h-5 mr-2" />
                  Resize Image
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
                Image Resized Successfully!
              </h3>

              <div className="bg-gray-50 rounded-lg p-6 max-w-md mx-auto mb-6">
                <div className="grid grid-cols-2 gap-4 text-center mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Original</p>
                    <p className="text-lg font-semibold text-gray-700">
                      {result.file.originalWidth} × {result.file.originalHeight}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Resized</p>
                    <p className="text-lg font-semibold text-green-600">
                      {result.file.width} × {result.file.height}
                    </p>
                  </div>
                </div>

                {/* Preview */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-2">Original</p>
                    {file && (
                      <img
                        src={URL.createObjectURL(file)}
                        alt="Original"
                        className="w-full rounded-lg border border-gray-200"
                        style={{ maxHeight: '150px', objectFit: 'contain' }}
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-2">Resized</p>
                    {result?.file?.url && (
                      <img
                        src={result.file.url}
                        alt="Resized"
                        className="w-full rounded-lg border border-gray-200"
                        style={{ maxHeight: '150px', objectFit: 'contain' }}
                      />
                    )}
                  </div>
                </div>
              </div>

              <Button onClick={handleDownload} size="lg" className="btn-primary">
                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                Download Resized Image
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

export default ResizeImage;
