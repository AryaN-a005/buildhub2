import React, { useRef, useState } from 'react';
import axiosInstance from '../services/axios';

interface MultiImageUploadProps {
  onUpload: (urls: string[]) => void;
  label: string;
  maxFiles?: number;
  className?: string;
}

export const MultiImageUpload: React.FC<MultiImageUploadProps> = ({ 
  onUpload, 
  label, 
  maxFiles = 4,
  className = ""
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (files.length > maxFiles) {
      alert(`You can only upload up to ${maxFiles} images.`);
      return;
    }

    setIsUploading(true);

    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      const { data } = await axiosInstance.post('/uploads/multiple', formData);
      setPreviews(data.urls);
      onUpload(data.urls);
    } catch (error: any) {
      console.error('Upload failed:', error);
      const message = error.response?.data?.message || 'Upload failed. Please try again.';
      alert(message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={className}>
      <label className="block text-white font-semibold mb-2">{label} (Max {maxFiles})</label>
      <div 
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed border-white/10 rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 transition-all bg-white/5 ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          multiple
          className="hidden"
        />
        
        {isUploading ? (
          <div className="flex items-center justify-center gap-2 text-primary">
            <span className="animate-spin text-xl">⏳</span>
            <span>Uploading {filesCount(fileInputRef)} files...</span>
          </div>
        ) : previews.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {previews.map((url, i) => (
              <img key={i} src={url} alt="preview" className="h-20 w-full object-cover rounded-lg border border-white/10" />
            ))}
          </div>
        ) : (
          <div className="text-gray-400">
            <span className="text-2xl mb-2 block">📸</span>
            Click to select up to {maxFiles} images
          </div>
        )}
      </div>
    </div>
  );
};

function filesCount(ref: React.RefObject<HTMLInputElement>) {
  return ref.current?.files?.length || 0;
}
