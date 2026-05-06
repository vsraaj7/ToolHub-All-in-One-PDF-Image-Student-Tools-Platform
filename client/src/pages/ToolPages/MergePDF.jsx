import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { pdfAPI } from '../../services/api.js';
import { FileUpload } from '../../components/tools/FileUpload.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { TOOLS } from '../../utils/constants.js';
import { DocumentArrowUpIcon, ArrowDownTrayIcon, TrashIcon } from '@heroicons/react/24/outline';

const MergePDF = () => {
  const [files, setFiles] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isAuthenticated, isPremium, user } = useAuth();
  const navigate = useNavigate();

  const tool = TOOLS.MERGE_PDF;

  const handleFilesSelect = useCallback((selectedFiles) => {
    setFiles(prev => [...prev, ...selectedFiles].slice(0, 20)); // Max 20 files
    setError(null);
    setResult(null);
  }, []);

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleProcess = async () => {
    if (files.length < 2) {
      toast.error('Please upload at least 2 PDF files');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await pdfAPI.merge(files);
      setResult(res.data.data);
      toast.success('PDFs merged successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to merge PDFs';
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

  const maxSizeMB = isPremium ? 100 : 10;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <DocumentArrowUpIcon className="w-8 h-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{tool.name}</h1>
              <p className="text-gray-600 mt-2">{tool.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                  Max {files.length}/20 files
                </span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                  Max size: {maxSizeMB}MB each
                </span>
                {!isPremium && (
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm rounded-full">
                    Free plan: Watermarked
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <FileUpload
            onFilesSelect={handleFilesSelect}
            accept=".pdf"
            multiple={true}
            maxFiles={20}
            maxSize={maxSizeMB * 1024 * 1024}
            className="mb-6"
          >
            {({ isDragging }) => (
              <p className="text-sm text-gray-500 mt-2">
                {isDragging ? 'Drop the PDFs here...' : 'Drag and drop PDF files or click to browse'}
              </p>
            )}
          </FileUpload>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium text-gray-900">
                Selected Files ({files.length})
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-medium text-gray-500">
                        {index + 1}.
                      </span>
                      <span className="text-sm text-gray-700 truncate max-w-md">
                        {file.name}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({(file.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex justify-end space-x-3">
            <Button
              onClick={handleProcess}
              loading={loading}
              disabled={files.length < 2 || loading}
              size="lg"
            >
              {loading ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Merging...
                </>
              ) : (
                <>
                  <DocumentArrowUpIcon className="w-5 h-5 mr-2" />
                  Merge {files.length} PDFs
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Result Section */}
        {result && (
          <div className="bg-white rounded-2xl shadow-sm p-8 animate-slide-up">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                PDF Merged Successfully!
              </h3>
              <p className="text-gray-600 mb-6">
                Your merged PDF is ready. Click the button below to download.
                {!isPremium && ' (Will be deleted after 1 hour)'}
              </p>
              <Button onClick={handleDownload} size="lg" className="btn-primary">
                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                Download Merged PDF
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

        {/* Usage Info for logged-in free users */}
        {isAuthenticated && !isPremium && result && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-6">
            <p className="text-sm text-yellow-900">
              <strong>Free Plan:</strong> You've used 1 of your 5 daily merges.{' '}
              <Link to="/pricing" className="text-primary-600 hover:underline font-medium">
                Upgrade to Premium
              </Link>{' '}
              for unlimited merges and no watermarks.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MergePDF;
