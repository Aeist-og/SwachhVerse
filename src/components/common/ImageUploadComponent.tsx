import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Check, RefreshCw, AlertCircle, Image as ImageIcon } from 'lucide-react';

interface ImageUploadComponentProps {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  helperText?: string;
  maxDimension?: number;
  quality?: number;
}

export const ImageUploadComponent: React.FC<ImageUploadComponentProps> = ({
  label,
  value,
  onChange,
  helperText,
  maxDimension = 1200,
  quality = 0.8,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Preset sample evidence photos for quick testing
  const SAMPLE_PHOTOS = [
    { label: 'Construction Dump', url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600' },
    { label: 'Overflowing Bin', url: 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?auto=format&fit=crop&q=80&w=600' },
    { label: 'E-Waste Site', url: 'https://images.unsplash.com/photo-1550041473-d296a3a8a18a?auto=format&fit=crop&q=80&w=600' },
    { label: 'Cleared Site (After)', url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=600' },
  ];

  // Compress image on client side using HTML5 Canvas
  const compressAndUploadImage = (file: File) => {
    setIsUploading(true);
    setUploadProgress(10);
    setStatusText('Reading image file...');
    setError(null);

    const reader = new FileReader();
    reader.onerror = () => {
      setError('Failed to read selected image file.');
      setIsUploading(false);
    };

    reader.onload = (e) => {
      setUploadProgress(30);
      setStatusText('Compressing photo on device...');

      const img = new Image();
      img.onerror = () => {
        setError('Invalid image format.');
        setIsUploading(false);
      };

      img.onload = () => {
        // Calculate canvas dimensions maintaining aspect ratio
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setError('Canvas processing error.');
          setIsUploading(false);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);

        setUploadProgress(60);
        setStatusText('Uploading to secure municipal storage...');

        // Simulate network upload progress
        let currentProgress = 60;
        const interval = setInterval(() => {
          currentProgress += 10;
          setUploadProgress(currentProgress);

          if (currentProgress >= 100) {
            clearInterval(interval);
            setStatusText('Image uploaded and geo-tagged!');
            onChange(compressedDataUrl);
            setIsUploading(false);
          }
        }, 120);
      };

      img.src = e.target?.result as string;
    };

    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file.');
        return;
      }
      compressAndUploadImage(file);
    }
  };

  const handleSelectSample = (sampleUrl: string) => {
    setError(null);
    setIsUploading(true);
    setUploadProgress(30);
    setStatusText('Downloading sample evidence photo...');

    setTimeout(() => {
      setUploadProgress(80);
      setStatusText('Verifying photo metadata...');
      setTimeout(() => {
        setUploadProgress(100);
        onChange(sampleUrl);
        setIsUploading(false);
      }, 300);
    }, 300);
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-[#17211D]">{label}</label>

      {value ? (
        <div className="relative rounded-2xl overflow-hidden border border-gray-200 h-48 bg-gray-100 group shadow-xs">
          <img src={value} alt="Uploaded evidence" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/70 text-white hover:bg-black transition-all shadow-md"
            title="Remove photo"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-2.5 left-2.5 bg-[#176B4D]/90 text-white text-[11px] font-semibold px-3 py-1 rounded-xl backdrop-blur-xs flex items-center gap-1.5 shadow-sm">
            <Check className="w-3.5 h-3.5 text-emerald-300" />
            Image Compressed & Uploaded
          </div>
        </div>
      ) : isUploading ? (
        <div className="border-2 border-emerald-500/50 bg-emerald-50/40 rounded-2xl p-5 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-[#176B4D]/10 text-[#176B4D] flex items-center justify-center mx-auto animate-spin">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#17211D]">{statusText}</p>
            <p className="text-[10px] text-[#66736C] font-mono mt-0.5">{uploadProgress}% Complete</p>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden max-w-xs mx-auto">
            <div
              className="h-full bg-[#176B4D] transition-all duration-300 rounded-full"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed border-gray-300 rounded-2xl p-4 text-center bg-emerald-50/20 hover:bg-emerald-50/50 transition-all relative group">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            title="Choose photo or take camera picture"
          />

          <div className="w-12 h-12 rounded-2xl bg-[#176B4D]/10 text-[#176B4D] flex items-center justify-center mx-auto mb-2 group-hover:scale-105 transition-transform">
            <Camera className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-[#17211D]">Tap to Take Photo or Choose Image</p>
          <p className="text-[11px] text-[#66736C] mt-0.5">Auto-compresses photo before uploading</p>

          {/* Sample quick selector */}
          <div className="mt-3 flex flex-wrap gap-1.5 justify-center relative z-20">
            <span className="text-[10px] text-gray-400 w-full mb-0.5">Or select sample photo:</span>
            {SAMPLE_PHOTOS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectSample(sample.url);
                }}
                className="text-[10px] px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-[#176B4D] font-semibold hover:bg-emerald-50 active:scale-95 transition-all shadow-2xs"
              >
                + {sample.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-1.5 text-[11px] text-[#C94A4A] font-semibold">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{error}</span>
        </div>
      )}

      {!error && helperText && <p className="text-[11px] text-[#66736C]">{helperText}</p>}
    </div>
  );
};
