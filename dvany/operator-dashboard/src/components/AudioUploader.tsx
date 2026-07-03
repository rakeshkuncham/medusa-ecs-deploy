import { useState, useRef } from 'react';
import { HiCloudArrowUp, HiXCircle } from 'react-icons/hi2';

interface AudioUploaderProps {
  onUpload: (file: File) => Promise<void>;
  accept?: string;
  maxSizeMB?: number;
}

export default function AudioUploader({ onUpload, accept = 'audio/*', maxSizeMB = 500 }: AudioUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File too large. Maximum ${maxSizeMB}MB.`);
      return;
    }
    setIsUploading(true);
    try {
      await onUpload(file);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200 ${
        isDragging
          ? 'border-indigo-500 bg-indigo-600/10'
          : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {isUploading ? (
        <div className="space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto" />
          <p className="text-gray-400">Uploading...</p>
        </div>
      ) : (
        <div className="space-y-3">
          <HiCloudArrowUp className="w-12 h-12 text-gray-500 mx-auto" />
          <p className="text-gray-300 font-medium">
            Drag & drop audio file here
          </p>
          <p className="text-sm text-gray-500">
            or click to browse • MP3, WAV, FLAC, AAC • Max {maxSizeMB}MB
          </p>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center justify-center gap-2 text-red-400 bg-red-600/10 rounded-lg p-3">
          <HiXCircle className="w-5 h-5" />
          <span className="text-sm">{error}</span>
        </div>
      )}
    </div>
  );
}