import React, { useState, useRef, useEffect } from 'react';
import { 
  AlertCircle, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  UploadCloud, 
  X, 
  ChevronDown, 
  Search, 
  Plus, 
  Minus, 
  Calendar as CalendarIcon,
  FileText,
  Image as ImageIcon,
  Loader2,
  AlertTriangle,
  HelpCircle
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

// ----------------------------------------------------
// 1. FormField Wrapper Component
// ----------------------------------------------------
export interface FormFieldProps {
  label?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  tooltip?: string;
  prefix?: string;
  className?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  required,
  error,
  hint,
  tooltip,
  prefix,
  className,
  children
}) => {
  return (
    <div className={cn('space-y-1.5 w-full', className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1">
            {label}
            {required && <span className="text-rose-500 font-bold">*</span>}
            {tooltip && (
              <span className="group relative cursor-pointer text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200">
                <HelpCircle size={13} />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-neutral-900 text-white text-[10px] py-1 px-2 rounded shadow-lg whitespace-nowrap z-30">
                  {tooltip}
                </span>
              </span>
            )}
          </label>
        </div>
      )}
      <div>{children}</div>
      {error ? (
        <div className="flex items-center gap-1 text-rose-500 text-[11px] font-medium mt-1 animate-in fade-in">
          <AlertCircle size={12} className="shrink-0" />
          <span>{error}</span>
        </div>
      ) : hint ? (
        <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1">{hint}</p>
      ) : null}
    </div>
  );
};

// ----------------------------------------------------
// 2. TextInput Component
// ----------------------------------------------------
export interface TextInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: string;
  onChange: (val: string) => void;
  error?: string;
  icon?: React.ReactNode;
  clearable?: boolean;
}

export const TextInput: React.FC<TextInputProps> = ({
  value,
  onChange,
  error,
  icon,
  clearable = true,
  type = 'text',
  className,
  placeholder,
  disabled,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="relative flex items-center w-full">
      {icon && (
        <div className="absolute left-3 text-neutral-400 pointer-events-none flex items-center justify-center">
          {icon}
        </div>
      )}
      <input
        type={isPassword ? (showPassword ? 'text' : 'password') : type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        className={cn(
          'w-full py-2.5 px-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/80 border text-xs font-medium text-neutral-900 dark:text-white transition-all focus:outline-none',
          error
            ? 'border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
            : 'border-neutral-200 dark:border-zinc-700 focus:border-gold-500 dark:focus:border-gold-500 focus:ring-1 focus:ring-gold-500',
          icon ? 'pl-9' : '',
          (isPassword || (clearable && value)) ? 'pr-9' : '',
          disabled && 'opacity-60 cursor-not-allowed bg-neutral-100 dark:bg-zinc-900',
          className
        )}
        {...props}
      />
      {isPassword ? (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
        >
          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      ) : clearable && value && !disabled ? (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-3 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
        >
          <X size={14} />
        </button>
      ) : null}
    </div>
  );
};

// ----------------------------------------------------
// 3. NumberInput Component
// ----------------------------------------------------
export interface NumberInputProps {
  value: number | '';
  onChange: (val: number | '') => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const NumberInput: React.FC<NumberInputProps> = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  error,
  placeholder = '0',
  disabled,
  className
}) => {
  const handleIncrement = () => {
    if (disabled) return;
    const current = typeof value === 'number' ? value : 0;
    const next = current + step;
    if (max !== undefined && next > max) return;
    onChange(next);
  };

  const handleDecrement = () => {
    if (disabled) return;
    const current = typeof value === 'number' ? value : 0;
    const next = current - step;
    if (min !== undefined && next < min) return;
    onChange(next);
  };

  return (
    <div className="relative flex items-center w-full">
      {prefix && (
        <span className="absolute left-3 text-xs font-semibold text-neutral-400 pointer-events-none">
          {prefix}
        </span>
      )}
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === '') {
            onChange('');
          } else {
            const num = parseFloat(val);
            if (!isNaN(num)) onChange(num);
          }
        }}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        placeholder={placeholder}
        className={cn(
          'w-full py-2.5 px-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/80 border text-xs font-semibold text-neutral-900 dark:text-white transition-all focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
          error
            ? 'border-rose-500 focus:border-rose-500'
            : 'border-neutral-200 dark:border-zinc-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500',
          prefix ? 'pl-8' : '',
          suffix ? 'pr-16' : 'pr-16',
          disabled && 'opacity-60 cursor-not-allowed',
          className
        )}
      />
      <div className="absolute right-1.5 flex items-center gap-1">
        {suffix && <span className="text-[11px] font-medium text-neutral-400 mr-1">{suffix}</span>}
        <button
          type="button"
          onClick={handleDecrement}
          disabled={disabled || (min !== undefined && typeof value === 'number' && value <= min)}
          className="p-1 rounded-lg bg-neutral-200/60 dark:bg-zinc-700 hover:bg-neutral-300 dark:hover:bg-zinc-600 text-neutral-700 dark:text-neutral-200 disabled:opacity-40"
        >
          <Minus size={12} />
        </button>
        <button
          type="button"
          onClick={handleIncrement}
          disabled={disabled || (max !== undefined && typeof value === 'number' && value >= max)}
          className="p-1 rounded-lg bg-neutral-200/60 dark:bg-zinc-700 hover:bg-neutral-300 dark:hover:bg-zinc-600 text-neutral-700 dark:text-neutral-200 disabled:opacity-40"
        >
          <Plus size={12} />
        </button>
      </div>
    </div>
  );
};

// ----------------------------------------------------
// 4. Select / Dropdown Component
// ----------------------------------------------------
export interface SelectOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps {
  value: string;
  onChange: (val: string) => void;
  options: SelectOption[] | string[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export const Select: React.FC<SelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  error,
  disabled,
  className
}) => {
  const normalizedOptions: SelectOption[] = options.map((opt) =>
    typeof opt === 'string' ? { label: opt, value: opt } : opt
  );

  return (
    <div className="relative w-full">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={cn(
          'w-full py-2.5 px-3 pr-8 rounded-xl bg-neutral-50 dark:bg-zinc-800/80 border text-xs font-semibold text-neutral-900 dark:text-white transition-all focus:outline-none appearance-none cursor-pointer',
          error
            ? 'border-rose-500 focus:border-rose-500'
            : 'border-neutral-200 dark:border-zinc-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500',
          disabled && 'opacity-60 cursor-not-allowed',
          className
        )}
      >
        {placeholder && (
          <option value="" disabled className="text-neutral-400">
            {placeholder}
          </option>
        )}
        {normalizedOptions.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
      />
    </div>
  );
};

// ----------------------------------------------------
// 5. SearchableSelect Component
// ----------------------------------------------------
export interface SearchableSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Search & select...',
  error,
  disabled
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedOpt = options.find((o) => o.value === value);
  const filtered = options.filter(
    (o) =>
      o.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.value.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full py-2.5 px-3 pr-8 rounded-xl bg-neutral-50 dark:bg-zinc-800/80 border text-xs font-semibold text-left flex items-center justify-between transition-all',
          error
            ? 'border-rose-500'
            : 'border-neutral-200 dark:border-zinc-700 focus:border-gold-500',
          selectedOpt ? 'text-neutral-900 dark:text-white' : 'text-neutral-400',
          disabled && 'opacity-60 cursor-not-allowed'
        )}
      >
        <span className="truncate">{selectedOpt ? selectedOpt.label : placeholder}</span>
        <ChevronDown size={14} className="text-neutral-400 shrink-0" />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-1 w-full rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-xl p-2 animate-in fade-in">
          <div className="relative mb-2">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Type to filter..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-neutral-100 dark:bg-zinc-800 rounded-lg text-neutral-900 dark:text-white focus:outline-none"
            />
          </div>

          <div className="max-h-48 overflow-y-auto space-y-0.5">
            {filtered.length === 0 ? (
              <p className="text-xs text-neutral-400 p-2 text-center">No options found</p>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                    setSearchTerm('');
                  }}
                  className={cn(
                    'w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between',
                    value === opt.value
                      ? 'bg-gold-500/10 text-gold-600 dark:text-gold-400 font-semibold'
                      : 'hover:bg-neutral-100 dark:hover:bg-zinc-800 text-neutral-700 dark:text-neutral-300'
                  )}
                >
                  <div>
                    <p>{opt.label}</p>
                    {opt.description && (
                      <p className="text-[10px] text-neutral-400">{opt.description}</p>
                    )}
                  </div>
                  {value === opt.value && <CheckCircle2 size={13} className="text-gold-500" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------
// 6. MultiSelect Component
// ----------------------------------------------------
export interface MultiSelectProps {
  value: string[];
  onChange: (val: string[]) => void;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select items...',
  error
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const toggleValue = (val: string) => {
    if (value.includes(val)) {
      onChange(value.filter((v) => v !== val));
    } else {
      onChange([...value, val]);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full min-h-[42px] p-2 rounded-xl bg-neutral-50 dark:bg-zinc-800/80 border text-xs font-semibold flex flex-wrap items-center gap-1.5 cursor-pointer transition-all',
          error ? 'border-rose-500' : 'border-neutral-200 dark:border-zinc-700'
        )}
      >
        {value.length === 0 ? (
          <span className="text-neutral-400 px-1">{placeholder}</span>
        ) : (
          value.map((val) => {
            const label = options.find((o) => o.value === val)?.label || val;
            return (
              <span
                key={val}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gold-500/15 text-gold-700 dark:text-gold-300 font-semibold text-[11px]"
              >
                {label}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleValue(val);
                  }}
                  className="hover:text-rose-500"
                >
                  <X size={12} />
                </button>
              </span>
            );
          })
        )}
        <ChevronDown size={14} className="text-neutral-400 ml-auto mr-1" />
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-xl p-2 max-h-48 overflow-y-auto space-y-1">
          {options.map((opt) => {
            const isSelected = value.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleValue(opt.value)}
                className={cn(
                  'w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors',
                  isSelected
                    ? 'bg-gold-500/10 text-gold-600 dark:text-gold-400 font-semibold'
                    : 'hover:bg-neutral-100 dark:hover:bg-zinc-800 text-neutral-700 dark:text-neutral-300'
                )}
              >
                <span>{opt.label}</span>
                {isSelected && <CheckCircle2 size={13} className="text-gold-500" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------
// 7. DatePicker Component
// ----------------------------------------------------
export interface DatePickerProps {
  value: string;
  onChange: (val: string) => void;
  min?: string;
  max?: string;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  min,
  max,
  error,
  disabled,
  placeholder
}) => {
  return (
    <div className="relative flex items-center w-full">
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        disabled={disabled}
        placeholder={placeholder}
        className={cn(
          'w-full py-2.5 px-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/80 border text-xs font-semibold text-neutral-900 dark:text-white transition-all focus:outline-none',
          error
            ? 'border-rose-500 focus:border-rose-500'
            : 'border-neutral-200 dark:border-zinc-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500',
          disabled && 'opacity-60 cursor-not-allowed'
        )}
      />
    </div>
  );
};

// ----------------------------------------------------
// 8. FileUpload & ImageUpload Components
// ----------------------------------------------------
export interface FileUploadProps {
  value?: File | string | null;
  onChange: (file: File | null) => void;
  accept?: string;
  maxSizeMB?: number;
  label?: string;
  error?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  value,
  onChange,
  accept = '.pdf,.doc,.docx,.png,.jpg',
  maxSizeMB = 10,
  label = 'Upload Document',
  error
}) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const fileName = typeof value === 'string' ? value : value?.name;

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.size > maxSizeMB * 1024 * 1024) {
      alert(`File size exceeds limit of ${maxSizeMB}MB`);
      return;
    }
    onChange(file);
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'p-4 rounded-xl border-2 border-dashed text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2',
          dragActive
            ? 'border-gold-500 bg-gold-500/5'
            : error
            ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/20'
            : 'border-neutral-300 dark:border-zinc-700 bg-neutral-50/50 dark:bg-zinc-800/40 hover:border-gold-500'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {fileName ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
            <FileText size={18} className="text-gold-500" />
            <span className="truncate max-w-[200px]">{fileName}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
              }}
              className="p-1 text-neutral-400 hover:text-rose-500"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <>
            <div className="w-10 h-10 rounded-full bg-gold-500/10 text-gold-600 flex items-center justify-center">
              <UploadCloud size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">{label}</p>
              <p className="text-[10px] text-neutral-400 mt-0.5">Drag & drop or browse ({accept})</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export interface ImageUploadProps {
  value?: string | File | null;
  onChange: (file: File | string | null) => void;
  error?: string;
  previewUrl?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  error,
  previewUrl
}) => {
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof value === 'string') {
      setLocalPreview(value);
    } else if (value instanceof File) {
      const url = URL.createObjectURL(value);
      setLocalPreview(url);
      return () => URL.revokeObjectURL(url);
    } else if (previewUrl) {
      setLocalPreview(previewUrl);
    } else {
      setLocalPreview(null);
    }
  }, [value, previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      onChange(files[0]);
    }
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      {localPreview ? (
        <div className="relative rounded-2xl overflow-hidden border border-neutral-200 dark:border-zinc-800 group h-40 bg-neutral-900 flex items-center justify-center">
          <img src={localPreview} alt="Preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-white/90 text-neutral-900 text-xs font-semibold shadow-sm"
            >
              Change Image
            </button>
            <button
              type="button"
              onClick={() => {
                setLocalPreview(null);
                onChange(null);
              }}
              className="p-1.5 rounded-lg bg-rose-600 text-white shadow-sm hover:bg-rose-700"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className={cn(
            'h-36 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 p-4',
            error
              ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/20'
              : 'border-neutral-300 dark:border-zinc-700 bg-neutral-50/50 dark:bg-zinc-800/40 hover:border-gold-500'
          )}
        >
          <div className="w-10 h-10 rounded-full bg-gold-500/10 text-gold-600 flex items-center justify-center">
            <ImageIcon size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">Upload Artwork Image</p>
            <p className="text-[10px] text-neutral-400 mt-0.5">PNG, JPG, WEBP up to 10MB</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------
// 9. Textarea Component
// ----------------------------------------------------
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onChange: (e: any) => void;
  maxLength?: number;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  value,
  onChange,
  maxLength,
  error,
  rows = 3,
  className,
  placeholder,
  disabled,
  ...props
}) => {
  return (
    <div className="relative w-full">
      <textarea
        value={value}
        onChange={onChange}
        rows={rows}
        maxLength={maxLength}
        disabled={disabled}
        placeholder={placeholder}
        className={cn(
          'w-full py-2.5 px-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/80 border text-xs font-medium text-neutral-900 dark:text-white transition-all focus:outline-none resize-y',
          error
            ? 'border-rose-500 focus:border-rose-500'
            : 'border-neutral-200 dark:border-zinc-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500',
          disabled && 'opacity-60 cursor-not-allowed',
          className
        )}
        {...props}
      />
      {maxLength && (
        <span className="absolute bottom-2 right-3 text-[10px] text-neutral-400">
          {value.length}/{maxLength}
        </span>
      )}
    </div>
  );
};

// ----------------------------------------------------
// 10. Checkbox & RadioGroup Components
// ----------------------------------------------------
export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled
}) => {
  return (
    <label
      className={cn(
        'flex items-start gap-2.5 cursor-pointer select-none',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => !disabled && onChange(e.target.checked)}
        disabled={disabled}
        className="mt-0.5 rounded border-neutral-300 dark:border-zinc-700 text-gold-500 focus:ring-gold-500 h-4 w-4 accent-gold-500"
      />
      {(label || description) && (
        <div>
          {label && <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">{label}</p>}
          {description && <p className="text-[11px] text-neutral-400">{description}</p>}
        </div>
      )}
    </label>
  );
};

export interface RadioOption {
  label: string;
  value: string;
  description?: string;
}

export interface RadioGroupProps {
  value: string;
  onChange: (val: string) => void;
  options: RadioOption[];
  disabled?: boolean;
  inline?: boolean;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  value,
  onChange,
  options,
  disabled,
  inline
}) => {
  return (
    <div className={cn('gap-3', inline ? 'flex flex-wrap items-center' : 'space-y-2')}>
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <label
            key={opt.value}
            className={cn(
              'flex items-start gap-2.5 p-3 rounded-xl border transition-all cursor-pointer',
              isSelected
                ? 'border-gold-500 bg-gold-500/5 dark:bg-gold-500/10'
                : 'border-neutral-200 dark:border-zinc-800 hover:border-neutral-300 dark:hover:border-zinc-700',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <input
              type="radio"
              name="radio-group"
              value={opt.value}
              checked={isSelected}
              onChange={() => !disabled && onChange(opt.value)}
              disabled={disabled}
              className="mt-0.5 text-gold-500 focus:ring-gold-500 h-4 w-4 accent-gold-500"
            />
            <div>
              <p className="text-xs font-bold text-neutral-900 dark:text-white">{opt.label}</p>
              {opt.description && <p className="text-[11px] text-neutral-400 mt-0.5">{opt.description}</p>}
            </div>
          </label>
        );
      })}
    </div>
  );
};

// ----------------------------------------------------
// 11. Toggle Switch Component
// ----------------------------------------------------
export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled
}) => {
  return (
    <div className="flex items-center justify-between gap-4">
      {(label || description) && (
        <div>
          {label && <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">{label}</p>}
          {description && <p className="text-[11px] text-neutral-400">{description}</p>}
        </div>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none',
          checked ? 'bg-gold-500' : 'bg-neutral-300 dark:bg-zinc-700',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </button>
    </div>
  );
};

// ----------------------------------------------------
// 12. FormSection Container Component
// ----------------------------------------------------
export interface FormSectionProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  collapsible?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({
  title,
  subtitle,
  icon,
  collapsible,
  children,
  className
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={cn('p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-8 h-8 rounded-xl bg-gold-500/10 text-gold-600 flex items-center justify-center font-bold">
              {icon}
            </div>
          )}
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">{title}</h3>
            {subtitle && <p className="text-[11px] text-neutral-400">{subtitle}</p>}
          </div>
        </div>
        {collapsible && (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-zinc-800 text-neutral-400"
          >
            <ChevronDown size={16} className={cn('transition-transform', collapsed && 'rotate-180')} />
          </button>
        )}
      </div>
      {!collapsed && <div className="space-y-4 pt-1">{children}</div>}
    </div>
  );
};

// ----------------------------------------------------
// 13. FormActions Action Bar Component
// ----------------------------------------------------
export interface FormActionsProps {
  onCancel?: () => void;
  onReset?: () => void;
  onSubmit?: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  resetLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export const FormActions: React.FC<FormActionsProps> = ({
  onCancel,
  onReset,
  onSubmit,
  submitLabel = 'Save Changes',
  cancelLabel = 'Cancel',
  resetLabel = 'Reset',
  loading,
  disabled,
  className
}) => {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-neutral-200 dark:border-zinc-800', className)}>
      <div>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            disabled={loading || disabled}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors disabled:opacity-50"
          >
            {resetLabel}
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {cancelLabel}
          </button>
        )}
        <button
          type={onSubmit ? 'button' : 'submit'}
          onClick={onSubmit}
          disabled={loading || disabled}
          className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white text-xs font-bold shadow-premium hover:opacity-95 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          <span>{submitLabel}</span>
        </button>
      </div>
    </div>
  );
};

// ----------------------------------------------------
// 14. ValidationMessage & SuccessMessage Alerts
// ----------------------------------------------------
export const ValidationMessage: React.FC<{ message: string; className?: string }> = ({ message, className }) => {
  if (!message) return null;
  return (
    <div className={cn('p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2 animate-in fade-in', className)}>
      <AlertCircle size={16} className="shrink-0" />
      <span>{message}</span>
    </div>
  );
};

export const SuccessMessage: React.FC<{ message: string; className?: string }> = ({ message, className }) => {
  if (!message) return null;
  return (
    <div className={cn('p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2 animate-in fade-in', className)}>
      <CheckCircle2 size={16} className="shrink-0" />
      <span>{message}</span>
    </div>
  );
};

// ----------------------------------------------------
// 15. ConfirmationModal Dialog Component
// ----------------------------------------------------
export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  isDanger?: boolean;
  loading?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant,
  isDanger,
  loading
}) => {
  if (!isOpen) return null;

  const effectiveDescription = description || message || '';
  const effectiveVariant = isDanger ? 'danger' : (variant || 'warning');

  const icons = {
    danger: <AlertTriangle size={24} className="text-rose-500" />,
    warning: <AlertTriangle size={24} className="text-amber-500" />,
    info: <CheckCircle2 size={24} className="text-emerald-500" />
  };

  const btnColors = {
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
    warning: 'bg-amber-600 hover:bg-amber-700 text-white',
    info: 'gold-gradient-bg text-white'
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-md w-full p-6 border border-neutral-200 dark:border-zinc-800 shadow-2xl relative animate-in fade-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 dark:hover:text-white">
          <X size={18} />
        </button>
        <div className="w-12 h-12 rounded-2xl bg-neutral-100 dark:bg-zinc-800 flex items-center justify-center mb-4">
          {icons[effectiveVariant]}
        </div>
        <h3 className="text-base font-bold text-neutral-900 dark:text-white">{title}</h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">{effectiveDescription}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300"
          >
            {cancelLabel}
          </button>
          <button
            onClick={() => { onConfirm(); onClose(); }}
            disabled={loading}
            className={cn('px-4 py-2 rounded-xl text-xs font-bold shadow-sm flex items-center gap-2', btnColors[effectiveVariant])}
          >
            {loading && <Loader2 size={13} className="animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
