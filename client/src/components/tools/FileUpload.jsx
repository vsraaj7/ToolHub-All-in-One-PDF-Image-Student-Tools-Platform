import { useState, useCallback } from 'react';
import { cn } from '../../utils/constants.js';
import { CloudArrowUpIcon } from '@heroicons/react/24/outline';

const FileUpload = ({
  onFilesSelect,
  accept = '*/*',
  multiple = false,
  maxFiles = 20,
  maxSize = 100 * 1024 * 1024, // 100MB default
  className = '',
  children
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState([]);

  const validateFile = (file) => {
    const newErrors = [];

    if (file.size > maxSize) {
      newErrors.push(`File ${file.name} is too large. Maximum size: ${(maxSize / 1024 / 1024).toFixed(0)}MB`);
    }

    if (accept && accept !== '*/*') {
      const allowedTypes = accept.split(',').map(t => t.trim());
      const isValidType = allowedTypes.some(type => {
        if (type.startsWith('.')) {
          return file.name.toLowerCase().endsWith(type.toLowerCase());
        }
        return file.type === type;
      });

      if (!isValidType) {
        newErrors.push(`File ${file.name} has invalid type. Allowed: ${accept}`);
      }
    }

    return newErrors;
  };

  const handleFiles = useCallback((files) => {
    const fileList = multiple ? Array.from(files) : [files[0]];

    const validFiles = [];
    const errors = [];

    for (const file of fileList) {
      const fileErrors = validateFile(file);
      if (fileErrors.length > 0) {
        errors.push(...fileErrors);
      } else {
        validFiles.push(file);
      }

      if (validFiles.length >= maxFiles) {
        break;
      }
    }

    if (errors.length > 0) {
      setErrors(errors);
    }

    if (validFiles.length > 0) {
      onFilesSelect(validFiles);
    }
  }, [onFilesSelect, multiple, maxFiles, maxSize, accept]);

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
    // Reset input
    e.target.value = '';
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'drop-zone cursor-pointer transition-all duration-200',
          isDragging && 'drop-zone-active border-primary-500 bg-primary-50',
          errors.length > 0 && 'border-red-300 bg-red-50'
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => document.getElementById(`file-input-${className}`)?.click()}
      >
        <input
          id={`file-input-${className}`}
          type="file"
          className="hidden"
          accept={accept}
          multiple={multiple}
          onChange={handleFileInput}
        />

        <div className="flex flex-col items-center justify-center py-8">
          <CloudArrowUpIcon className="w-12 h-12 text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-700 mb-2">
            Drop files here or click to upload
          </p>
          <p className="text-sm text-gray-500">
            {accept ? `Accepted formats: ${accept}` : 'Any file type'}
            {multiple && ` (max ${maxFiles} files)`}
          </p>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="mt-3 space-y-1">
          {errors.map((error, idx) => (
            <p key={idx} className="text-sm text-red-600">
              ⚠️ {error}
            </p>
          ))}
        </div>
      )}

      {children && typeof children === 'function' && (
        children({ isDragging, errors })
      )}
    </div>
  );
};

export { FileUpload };
