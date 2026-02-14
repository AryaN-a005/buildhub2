import React, { useRef, useState } from 'react';
import axiosInstance from '../services/axios';
import { AxiosError } from 'axios';
import LoadingIcon from '../icons/loading';
import { useUIStore } from '../app/store';

interface FileUploadProps {
  onUpload: (url: string, publicId: string) => void;
  label: string;
  accept?: string;
  className?: string;
  maxSizeMB?: number;
  uploadType?: 'avatar' | 'banner' | 'screenshot' | 'attachment';
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  onUpload, 
  label, 
  accept = "image/*,.pdf,.doc,.docx,.txt",
  className = "",
  maxSizeMB = 2,
  uploadType = 'attachment'
}) => {
  const { addNotification } = useUIStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > maxSizeMB * 1024 * 1024) {
      addNotification(`File is too large. Maximum size is ${maxSizeMB}MB.`, 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setFileName(file.name);
    setIsUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await axiosInstance.post(`/uploads/single?type=${uploadType}`, formData);
      onUpload(data.url, data.publicId);
    } catch (error) {
      console.error('Upload failed:', error);
      const axiosError = error as AxiosError<{ message?: string }>;
      const message = axiosError.response?.data?.message || 'File upload failed. Please try again.';
      addNotification(message, 'error');
      setFileName(null);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={className}>
      <label className="block text-white font-semibold mb-2">{label}</label>
      <div 
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed border-white/10 rounded-xl p-4 text-center cursor-pointer hover:border-primary/50 transition-all bg-white/5 ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept={accept}
          className="hidden"
        />
        {isUploading ? (
          <div className="flex items-center justify-center gap-2 text-primary">
            <LoadingIcon className="w-5 h-5" />
            <span>Uploading...</span>
          </div>
        ) : fileName ? (
          <div className="text-green-400 truncate">
            ✓ {fileName}
          </div>
        ) : (
          <div className="text-gray-400">
            Click to select or drag and drop
          </div>
        )}
      </div>
    </div>
  );
};
