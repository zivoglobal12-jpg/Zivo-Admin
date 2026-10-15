import React, { useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { uploadImageApi } from '../../services/api';

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Picks an image, uploads it to Cloudinary straight away (through the backend)
 * and hands back the https URL, so forms only ever save a URL.
 */
export const CloudinaryImageField: React.FC<{
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  hint?: string;
  aspect?: string;
}> = ({ label, value, onChange, folder = 'storefront', hint, aspect = 'aspect-[16/9]' }) => {
  const [uploading, setUploading] = useState(false);

  const pick = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Choose an image file');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error('Keep images under 10 MB');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = async () => {
      setUploading(true);
      const res = await uploadImageApi(reader.result as string, folder);
      setUploading(false);
      if (res.success && res.data?.url) {
        onChange(res.data.url);
        toast.success('Image uploaded to Cloudinary');
      } else {
        toast.error(res.message || 'The upload failed');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">{label}</label>
      <div className={`relative ${aspect} w-full overflow-hidden rounded-xl border border-dashed border-neutral-300 dark:border-zinc-700 bg-neutral-50 dark:bg-zinc-900`}>
        {value ? <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
        <label
          className={`absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1.5 text-xs font-semibold transition-colors ${
            value ? 'bg-black/0 text-transparent hover:bg-black/45 hover:text-white' : 'text-neutral-500 hover:text-gold-600'
          }`}
        >
          {uploading ? <Loader2 size={20} className="animate-spin text-gold-500" /> : <ImagePlus size={20} />}
          {uploading ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
          <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-neutral-400">{hint}</p>
        {value ? (
          <button onClick={() => onChange('')} className="text-[11px] font-bold text-neutral-500 hover:text-rose-500 flex items-center gap-1">
            <Trash2 size={12} /> Remove
          </button>
        ) : null}
      </div>
    </div>
  );
};
