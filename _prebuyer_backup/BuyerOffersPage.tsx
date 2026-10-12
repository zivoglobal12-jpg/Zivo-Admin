import React, { useState, useEffect } from 'react';
import { Tag, Plus, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

export const BuyerOffersPage = ({ setCurrentTab }: { setCurrentTab: any }) => {
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', link: '', imageUrl: '' });

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/buyer-offers');
      const data = await res.json();
      if (data.success) {
        setOffers(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/buyer-offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Buyer offer published successfully!');
        setFormData({ title: '', description: '', link: '', imageUrl: '' });
        fetchOffers();
      } else {
        toast.error('Failed to create offer');
      }
    } catch (e) {
      console.error(e);
      toast.error('Error creating offer');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-serif">Buyer Promotional Offers</h1>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Create New Promotion</h2>
        <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
          <div>
            <label className="block text-sm font-medium mb-1">Offer Title / Banner Text *</label>
            <input 
              required
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 rounded-xl px-4 py-2"
              placeholder="e.g. Special Offer - Spring Savings"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description (Optional)</label>
            <input 
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 rounded-xl px-4 py-2"
              placeholder="e.g. 50% Off Everything"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Link URL (Optional)</label>
            <input 
              value={formData.link}
              onChange={e => setFormData({...formData, link: e.target.value})}
              className="w-full bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 rounded-xl px-4 py-2"
              placeholder="/offers/spring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Image / Icon (Optional)</label>
            <input 
              type="file"
              accept="image/*"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setFormData({...formData, imageUrl: reader.result as string});
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="w-full bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 rounded-xl px-4 py-2 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-black file:text-white dark:file:bg-white dark:file:text-black hover:file:bg-neutral-800"
            />
            {formData.imageUrl && (
              <div className="mt-2">
                <img src={formData.imageUrl} alt="Preview" className="h-16 w-16 object-cover rounded-lg border border-neutral-200 dark:border-zinc-700" />
              </div>
            )}
          </div>
          <button type="submit" className="px-6 py-2 bg-black dark:bg-white text-white dark:text-black rounded-xl font-medium flex items-center gap-2 hover:bg-neutral-800 transition">
            <Plus size={18} /> Publish to Buyer App
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Past Offers</h2>
        {loading ? <p className="text-sm text-neutral-500">Loading...</p> : (
          <div className="space-y-4">
            {offers.map(offer => (
              <div key={offer._id} className="flex items-center justify-between p-4 border border-neutral-100 dark:border-zinc-800 rounded-xl bg-neutral-50/50 dark:bg-zinc-800/50">
                <div>
                  <h3 className="font-semibold flex items-center gap-2 text-neutral-900 dark:text-white">
                    {offer.title} 
                    {offer.isActive && <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[10px] px-2 py-0.5 rounded-full font-bold">ACTIVE</span>}
                  </h3>
                  <p className="text-sm text-neutral-500 mt-1">{offer.description}</p>
                </div>
                <div className="text-xs text-neutral-400">
                  {new Date(offer.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
            {offers.length === 0 && <p className="text-sm text-neutral-500">No offers found.</p>}
          </div>
        )}
      </div>
    </div>
  );
};
