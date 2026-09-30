import React, { useState } from 'react';
import { Search, Filter, Camera, Upload, X, Check, ChevronDown } from 'lucide-react';

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label: string;
  error?: string;
  helperText?: string;
  multiline?: boolean;
  rows?: number;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  helperText,
  multiline = false,
  rows = 3,
  className = '',
  id,
  ...props
}) => {
  const fieldId = id || `field-${Math.random().toString(36).substring(2, 9)}`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={fieldId} className="block text-xs font-semibold text-[#17211D]">
        {label}
      </label>

      {multiline ? (
        <textarea
          id={fieldId}
          rows={rows}
          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#17211D] placeholder:text-gray-400 focus:outline-none focus:ring-2 transition-all ${
            error
              ? 'border-[#C94A4A] focus:ring-[#C94A4A]/20'
              : 'border-gray-200 focus:border-[#176B4D] focus:ring-[#176B4D]/20'
          }`}
          {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={fieldId}
          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#17211D] placeholder:text-gray-400 focus:outline-none focus:ring-2 transition-all ${
            error
              ? 'border-[#C94A4A] focus:ring-[#C94A4A]/20'
              : 'border-gray-200 focus:border-[#176B4D] focus:ring-[#176B4D]/20'
          }`}
          {...props}
        />
      )}

      {error && <p className="text-[11px] font-medium text-[#C94A4A]">{error}</p>}
      {!error && helperText && <p className="text-[11px] text-[#66736C]">{helperText}</p>}
    </div>
  );
};

interface DropdownProps {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({ label, options, value, onChange, error }) => {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#17211D]">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#17211D] appearance-none focus:outline-none focus:ring-2 transition-all ${
            error
              ? 'border-[#C94A4A] focus:ring-[#C94A4A]/20'
              : 'border-gray-200 focus:border-[#176B4D] focus:ring-[#176B4D]/20'
          }`}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
      {error && <p className="text-[11px] font-medium text-[#C94A4A]">{error}</p>}
    </div>
  );
};

interface SearchFilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedFilter: string;
  onFilterChange: (value: string) => void;
  filterOptions: { value: string; label: string }[];
  placeholder?: string;
}

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  searchTerm,
  onSearchChange,
  selectedFilter,
  onFilterChange,
  filterOptions,
  placeholder = 'Search by ID, ward or location...',
}) => {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs text-[#17211D] placeholder:text-gray-400 focus:outline-none focus:border-[#176B4D] focus:ring-2 focus:ring-[#176B4D]/20 transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="relative shrink-0">
        <select
          value={selectedFilter}
          onChange={(e) => onFilterChange(e.target.value)}
          className="px-3 py-2.5 pr-7 rounded-xl border border-gray-200 bg-white text-xs text-[#17211D] font-medium appearance-none focus:outline-none focus:border-[#176B4D]"
        >
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <Filter className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
    </div>
  );
};

interface ImageUploadProps {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  helperText?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ label, value, onChange, helperText }) => {
  const SAMPLE_PHOTOS = [
    { label: 'Construction Debris', url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600' },
    { label: 'Overflowing Bin', url: 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?auto=format&fit=crop&q=80&w=600' },
    { label: 'E-Waste Dump', url: 'https://images.unsplash.com/photo-1550041473-d296a3a8a18a?auto=format&fit=crop&q=80&w=600' },
    { label: 'Cleared Site (After)', url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=600' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#17211D]">{label}</label>

      {value ? (
        <div className="relative rounded-2xl overflow-hidden border border-gray-200 h-48 bg-gray-100 group">
          <img src={value} alt="Uploaded evidence" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors shadow-md"
            title="Remove photo"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-2 left-2 bg-emerald-900/90 text-white text-[10px] px-2.5 py-1 rounded-lg font-mono backdrop-blur-xs flex items-center gap-1.5 shadow-sm">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            Image Attached & Geo-Tagged
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed border-gray-300 rounded-2xl p-4 text-center bg-emerald-50/30 hover:bg-emerald-50/60 transition-colors relative">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            title="Choose photo or take camera picture"
          />

          <div className="w-11 h-11 rounded-2xl bg-[#176B4D]/10 text-[#176B4D] flex items-center justify-center mx-auto mb-2">
            <Camera className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-[#17211D]">Take Photo or Upload Image</p>
          <p className="text-[11px] text-[#66736C] mt-0.5">Click anywhere to open camera or browse files</p>

          <div className="mt-3 flex flex-wrap gap-1.5 justify-center relative z-20">
            <span className="text-[10px] text-gray-400 w-full mb-0.5">Or choose sample test photo:</span>
            {SAMPLE_PHOTOS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(sample.url);
                }}
                className="text-[10px] px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-[#176B4D] font-semibold hover:bg-emerald-50 active:scale-95 transition-all shadow-2xs"
              >
                + {sample.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {helperText && <p className="text-[11px] text-[#66736C]">{helperText}</p>}
    </div>
  );
};
