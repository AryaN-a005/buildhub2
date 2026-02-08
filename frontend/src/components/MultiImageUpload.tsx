import React, { useRef, useState, useEffect } from 'react';
import axiosInstance from '../services/axios';
import { AxiosError } from 'axios';

interface MultiImageUploadProps {
  onUpload: (files: { url: string; publicId: string }[]) => void;
  value?: { url: string; publicId: string }[];
  label: string;
  maxFiles?: number;
  className?: string;
}

export const MultiImageUpload: React.FC<MultiImageUploadProps> = ({ 
  onUpload, 
  value = [],
  label, 
  maxFiles = 4,
  className = ""
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previews, setPreviews] = useState<{ url: string; publicId: string }[]>(value);

  useEffect(() => {
    setPreviews(value);
  }, [value]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (previews.length + files.length > maxFiles) {
      alert(`You can only upload up to ${maxFiles} images in total.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Check individual file sizes (2MB max)
    const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
    const oversizedFiles = files.filter(file => file.size > MAX_IMAGE_SIZE);
    if (oversizedFiles.length > 0) {
      alert(`Some images are too large. Maximum size per image is 2MB.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);

    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      const { data } = await axiosInstance.post('/uploads/multiple', formData);
      const newFiles = [...previews, ...data.files];
      setPreviews(newFiles);
      onUpload(newFiles);
    } catch (error) {
      console.error('Upload failed:', error);
      const axiosError = error as AxiosError<{ message?: string }>;
      const message = axiosError.response?.data?.message || 'Upload failed. Please try again.';
      alert(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    const newPreviews = previews.filter((_, i) => i !== index);
    setPreviews(newPreviews);
    onUpload(newPreviews);
  };

  return (
    <div className={className}>
      <label className="block text-white font-semibold mb-2">{label} ({previews.length}/{maxFiles})</label>
      <div 
        className={`border-2 border-dashed border-white/10 rounded-xl p-6 text-center transition-all bg-white/5 ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          multiple
          className="hidden"
        />
        
        {previews.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            {previews.map((file, i) => (
              <div key={i} className="relative group">
                <img src={file.url} alt="preview" className="h-20 w-full object-cover rounded-lg border border-white/10" />
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(i);
                  }}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {previews.length < maxFiles && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-4 text-gray-400 hover:text-primary transition-colors flex flex-col items-center justify-center gap-2"
          >
            {isUploading ? (
              <div className="flex items-center justify-center gap-2 text-primary">
                <span className="animate-spin text-xl">⏳</span>
                <span>Uploading images...</span>
              </div>
            ) : (
              <>
                <span className="text-2xl">📸</span>
                <span>Click to select up to {maxFiles - previews.length} more images</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
