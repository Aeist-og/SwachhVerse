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

import { ImageUploadComponent } from './ImageUploadComponent';

export const ImageUpload = ImageUploadComponent;
