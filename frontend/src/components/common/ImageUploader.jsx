import React, { useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { cn } from '../../utils/helpers.js';

export const ImageUploader = ({
  value = [], // Array of URLs or single URL string
  onChange,
  multiple = false,
  maxFiles = 4,
  label = 'Upload pictures',
  description = 'PNG, JPG, WebP up to 10MB (compressed to ≤300KB)',
  fileName,
  bucket,
  className,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);

  const images = Array.isArray(value) ? value : value ? [value] : [];

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (multiple && images.length + files.length > maxFiles) {
      setError(`You can only upload a maximum of ${maxFiles} images.`);
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      const token = localStorage.getItem('token');
      const apiBase = import.meta.env.VITE_API_URL || '/api';
      const uploadedPaths = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append('image', file);
        if (fileName) {
          formData.append('fileName', fileName);
        }
        if (bucket) {
          formData.append('bucket', bucket);
        }

        const res = await fetch(`${apiBase}/upload/image`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Upload failed');
        }

        uploadedPaths.push(data.data.file_path);
      }

      if (multiple) {
        onChange([...images, ...uploadedPaths]);
      } else {
        onChange(uploadedPaths[0]);
      }
    } catch (err) {
      setError(err.message || 'Failed to upload image.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = (indexToRemove) => {
    if (multiple) {
      onChange(images.filter((_, idx) => idx !== indexToRemove));
    } else {
      onChange('');
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      {label && <label className="block text-sm font-semibold text-slate-700">{label}</label>}

      {/* Image previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((img, idx) => (
            <div
              key={idx}
              className="relative group aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm"
            >
              <img
                src={img.startsWith('http') || img.startsWith('/api') ? img : `${import.meta.env.VITE_API_URL || '/api'}/upload/view/${encodeURIComponent(img)}`}
                alt={`Upload ${idx + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=300&auto=format&fit=crop&q=80';
                }}
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="absolute top-2 right-2 w-7 h-7 bg-rose-600 text-white rounded-full flex items-center justify-center opacity-90 hover:opacity-100 shadow-md transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload dropzone */}
      {(!images.length || (multiple && images.length < maxFiles)) && (
        <label
          className={cn(
            'flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200',
            isUploading
              ? 'border-indigo-400 bg-indigo-50/50 cursor-wait'
              : 'border-slate-300 hover:border-indigo-500 bg-white hover:bg-slate-50'
          )}
        >
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple={multiple}
            onChange={handleFileChange}
            disabled={isUploading}
            className="hidden"
          />
          {isUploading ? (
            <div className="flex flex-col items-center gap-2 text-indigo-600">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="text-xs font-semibold">Uploading...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-2">
                <Upload className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-slate-700">Click to upload image</span>
              <span className="text-xs text-slate-400 mt-0.5">{description}</span>
            </div>
          )}
        </label>
      )}

      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
};
