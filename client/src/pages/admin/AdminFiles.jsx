import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { adminAPI } from '../../services/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { formatDate, formatFileSize } from '../../utils/constants.js';
import {
  MagnifyingGlassIcon,
  TrashIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';

const AdminFiles = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [toolFilter, setToolFilter] = useState('');

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
      return;
    }

    loadFiles();
  }, [isAdmin, page, toolFilter]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 30,
        ...(toolFilter && { tool: toolFilter })
      };

      const res = await adminAPI.getFiles(params);
      setFiles(res.data.data.files);
      setTotalPages(res.data.data.pagination.pages);
    } catch (error) {
      toast.error('Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFile = async (fileId, fileName) => {
    if (!confirm(`Are you sure you want to delete "${fileName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await adminAPI.deleteFile(fileId);
      toast.success('File deleted successfully');
      loadFiles();
    } catch (error) {
      toast.error('Failed to delete file');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">File Management</h1>
              <p className="text-gray-600 mt-1">View and manage all processed files</p>
            </div>

            <div className="flex items-center space-x-3">
              <select
                value={toolFilter}
                onChange={(e) => { setToolFilter(e.target.value); setPage(1); }}
                className="input w-full sm:w-48"
              >
                <option value="">All Tools</option>
                <option value="MERGE_PDF">Merge PDF</option>
                <option value="SPLIT_PDF">Split PDF</option>
                <option value="COMPRESS_PDF">Compress PDF</option>
                <option value="JPG_TO_PDF">JPG to PDF</option>
                <option value="COMPRESS_IMAGE">Compress Image</option>
                <option value="RESIZE_IMAGE">Resize Image</option>
                <option value="CONVERT_IMAGE">Convert Image</option>
                <option value="REMOVE_BG">Remove Background</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner size="lg" />
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No files found.</p>
            </div>
          ) : (
            <>
              {/* Files Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b">
                      <th className="pb-3 font-semibold">File</th>
                      <th className="pb-3 font-semibold">User</th>
                      <th className="pb-3 font-semibold">Tool</th>
                      <th className="pb-3 font-semibold">Size</th>
                      <th className="pb-3 font-semibold">Watermarked</th>
                      <th className="pb-3 font-semibold">Date</th>
                      <th className="pb-3 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map((file) => (
                      <tr key={file.id} className="border-b border-gray-100">
                        <td className="py-4">
                          <div>
                            <p className="font-medium text-gray-900 max-w-xs truncate">{file.fileName}</p>
                            <p className="text-xs text-gray-500">{file.id}</p>
                          </div>
                        </td>
                        <td className="py-4">
                          <div>
                            <p className="text-gray-900">{file.user?.name || 'Guest'}</p>
                            <p className="text-xs text-gray-500">{file.user?.email || '-'}</p>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {file.toolUsed}
                          </span>
                        </td>
                        <td className="py-4 text-gray-600">{formatFileSize(file.fileSize)}</td>
                        <td className="py-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            file.isWatermarked
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {file.isWatermarked ? 'Yes' : 'No'}
                          </span>
                        </td>
                        <td className="py-4 text-gray-600">{formatDate(file.createdAt)}</td>
                        <td className="py-4">
                          <div className="flex items-center space-x-2">
                            <a
                              href={file.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 text-gray-400 hover:text-primary-600"
                              title="Download"
                            >
                              <ArrowDownTrayIcon className="w-5 h-5" />
                            </a>
                            <button
                              onClick={() => handleDeleteFile(file.id, file.fileName)}
                              className="p-1 text-gray-400 hover:text-red-600"
                              title="Delete"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6 flex justify-center items-center space-x-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-gray-600">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminFiles;
