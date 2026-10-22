import React, { useState, useEffect } from 'react';
import { 
  Info, 
  HelpCircle, 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  Mail,
  Phone,
  Clock,
  User,
  Building,
  Award
} from 'lucide-react';
import { 
  fetchAboutContentApi, 
  saveAboutContentApi, 
  fetchHelpContentApi, 
  saveHelpFaqApi, 
  deleteHelpFaqApi, 
  saveHelpContactApi 
} from '../../services/api';
import { toast } from 'sonner';

export const AppContentPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'about' | 'help'>('about');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // About Zivo State
  const [aboutData, setAboutData] = useState({
    appName: 'ZIVO Reviewer Portal',
    tagline: 'Empowering Art Expertise & Authentication',
    appVersion: '2.4.0',
    overview: 'ZIVO is an elite art evaluation ecosystem connecting master reviewers with verified artwork submissions across India. Built for speed, precision, and digital security.',
    stats: [
      { label: 'Artworks Evaluated', value: '14,200+' },
      { label: 'Active Reviewers', value: '450+' },
      { label: 'Avg Review Time', value: '< 24 Hours' },
      { label: 'Authenticity Guarantee', value: '99.8%' },
    ],
    leadership: [
      { name: 'Dr. Alok Verma', role: 'Head of Curation', bio: 'Former Chief Conservator at National Gallery of Modern Art.' },
      { name: 'Sneha Roy', role: 'Lead Art Historian', bio: 'Specialist in 19th & 20th century South Asian Fine Art.' },
      { name: 'Rohan Mehta', role: 'Director of Operations', bio: '12+ years optimizing fine art logistics and provenance security.' },
    ],
  });

  // Help & Support State
  const [contactData, setContactData] = useState({
    email: 'support@zivoart.com',
    phone: '+91 9800000000',
    whatsapp: '919800000000',
    hours: 'Mon - Sat (9:00 AM - 7:00 PM IST)',
    responseTime: 'Within 2 hours',
  });
  const [faqs, setFaqs] = useState<Array<{ id: string; category: string; q: string; a: string }>>([]);

  // Modal / Editing states for FAQ
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<{ id?: string; target?: string; q: string; a: string }>({
    target: 'seller',
    q: '',
    a: '',
  });

  const [faqFilter, setFaqFilter] = useState<'ALL' | 'seller' | 'reviewer'>('ALL');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [aboutRes, helpRes] = await Promise.all([
        fetchAboutContentApi(),
        fetchHelpContentApi(),
      ]);

      if (aboutRes.success && aboutRes.data) {
        setAboutData(aboutRes.data);
      }
      if (helpRes.success && helpRes.data) {
        if (helpRes.data.faqs) setFaqs(helpRes.data.faqs);
        if (helpRes.data.contact) setContactData(helpRes.data.contact);
      }
    } catch (e) {
      console.error('Failed to load app content data:', e);
      toast.error('Failed to load content data from server');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAbout = async () => {
    setSaving(true);
    try {
      const res = await saveAboutContentApi(aboutData);
      if (res.success) {
        toast.success('About Zivo content updated successfully!');
      } else {
        toast.error(res.message || 'Failed to update About content');
      }
    } catch (e) {
      toast.error('Error saving About Zivo content');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveContact = async () => {
    setSaving(true);
    try {
      const res = await saveHelpContactApi(contactData);
      if (res.success) {
        toast.success('Support contact info updated!');
      } else {
        toast.error(res.message || 'Failed to update contact info');
      }
    } catch (e) {
      toast.error('Error saving contact info');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq.q || !editingFaq.a) {
      toast.error('Please fill in both Question and Answer fields');
      return;
    }
    setSaving(true);
    try {
      const res = await saveHelpFaqApi(editingFaq);
      if (res.success) {
        toast.success(editingFaq.id ? 'FAQ updated successfully!' : 'New FAQ added!');
        setFaqModalOpen(false);
        setEditingFaq({ q: '', a: '' });
        loadData();
      } else {
        toast.error(res.message || 'Failed to save FAQ');
      }
    } catch (e) {
      toast.error('Error saving FAQ');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFaq = async (faqId: string) => {
    if (!confirm('Are you sure you want to remove this FAQ entry?')) return;
    try {
      const res = await deleteHelpFaqApi(faqId);
      if (res.success) {
        toast.success('FAQ removed successfully!');
        setFaqs(prev => prev.filter(f => f.id !== faqId));
      } else {
        toast.error(res.message || 'Failed to delete FAQ');
      }
    } catch (e) {
      toast.error('Error deleting FAQ');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold font-serif text-neutral-900 dark:text-white flex items-center gap-2">
            <Building className="text-amber-500" size={26} />
            Reviewer App Content Management
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Manage dynamic data for "About Zivo" and "Help & Support" screens shown in the Reviewer Mobile App.
          </p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-neutral-700 dark:text-neutral-300 transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh Data
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-200 dark:border-zinc-800">
        <button
          onClick={() => setActiveTab('about')}
          className={`px-5 py-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'about'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400'
              : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
          }`}
        >
          <Info size={18} />
          About Zivo Settings
        </button>
        <button
          onClick={() => setActiveTab('help')}
          className={`px-5 py-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'help'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400'
              : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
          }`}
        >
          <HelpCircle size={18} />
          Help & Support FAQs
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-neutral-500">
          <RefreshCw className="animate-spin mr-2" size={20} />
          Loading content settings...
        </div>
      ) : activeTab === 'about' ? (
        /* TAB 1: ABOUT ZIVO MANAGEMENT */
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-neutral-200 dark:border-zinc-800 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <Award className="text-amber-500" size={20} />
              Basic Application Info
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  App Name
                </label>
                <input
                  type="text"
                  value={aboutData.appName}
                  onChange={(e) => setAboutData({ ...aboutData, appName: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  App Tagline
                </label>
                <input
                  type="text"
                  value={aboutData.tagline}
                  onChange={(e) => setAboutData({ ...aboutData, tagline: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Version
                </label>
                <input
                  type="text"
                  value={aboutData.appVersion}
                  onChange={(e) => setAboutData({ ...aboutData, appVersion: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                Overview & Mission Statement
              </label>
              <textarea
                rows={3}
                value={aboutData.overview}
                onChange={(e) => setAboutData({ ...aboutData, overview: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
              />
            </div>
          </div>

          {/* Key Platform Statistics */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-neutral-200 dark:border-zinc-800 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Key Statistics Highlights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aboutData.stats.map((stat, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 rounded-lg border border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-950">
                  <div className="flex-1 space-y-1">
                    <input
                      type="text"
                      placeholder="Metric Label (e.g. Artworks Evaluated)"
                      value={stat.label}
                      onChange={(e) => {
                        const newStats = [...aboutData.stats];
                        newStats[idx].label = e.target.value;
                        setAboutData({ ...aboutData, stats: newStats });
                      }}
                      className="w-full text-xs font-semibold px-2 py-1 rounded border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-neutral-900 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Metric Value (e.g. 14,200+)"
                      value={stat.value}
                      onChange={(e) => {
                        const newStats = [...aboutData.stats];
                        newStats[idx].value = e.target.value;
                        setAboutData({ ...aboutData, stats: newStats });
                      }}
                      className="w-full text-sm font-bold text-amber-600 dark:text-amber-400 px-2 py-1 rounded border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Save About Zivo Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSaveAbout}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm rounded-lg shadow-md transition-colors disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save About Zivo Changes'}
            </button>
          </div>
        </div>
      ) : (
        /* TAB 2: HELP & SUPPORT MANAGEMENT */
        <div className="space-y-6">
          {/* Contact Details Card */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-neutral-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <Mail className="text-amber-500" size={20} />
                Support Desk Contact Details
              </h2>
              <button
                onClick={handleSaveContact}
                disabled={saving}
                className="px-4 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Save size={14} />
                Save Contact Info
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Support Email
                </label>
                <input
                  type="email"
                  value={contactData.email}
                  onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Support Phone Hotline
                </label>
                <input
                  type="text"
                  value={contactData.phone}
                  onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  WhatsApp Concierge Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. 919876543210"
                  value={contactData.whatsapp || ''}
                  onChange={(e) => setContactData({ ...contactData, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Working Hours
                </label>
                <input
                  type="text"
                  value={contactData.hours}
                  onChange={(e) => setContactData({ ...contactData, hours: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Avg Response Time
                </label>
                <input
                  type="text"
                  value={contactData.responseTime}
                  onChange={(e) => setContactData({ ...contactData, responseTime: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* FAQs List Section */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-neutral-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Frequently Asked Questions</h2>
                <p className="text-xs text-neutral-500">Manage FAQs for Seller App and Reviewer App.</p>
              </div>

              <div className="flex items-center gap-3">
                {/* Target App Filter */}
                <div className="flex items-center bg-neutral-100 dark:bg-zinc-800 p-1 rounded-lg text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setFaqFilter('ALL')}
                    className={`px-3 py-1 rounded-md transition-all ${faqFilter === 'ALL' ? 'bg-white dark:bg-zinc-900 text-neutral-900 dark:text-white shadow-xs font-bold' : 'text-neutral-500'}`}
                  >
                    All Apps
                  </button>
                  <button
                    type="button"
                    onClick={() => setFaqFilter('seller')}
                    className={`px-3 py-1 rounded-md transition-all ${faqFilter === 'seller' ? 'bg-amber-500 text-white font-bold' : 'text-neutral-500'}`}
                  >
                    🛍️ Seller App
                  </button>
                  <button
                    type="button"
                    onClick={() => setFaqFilter('reviewer')}
                    className={`px-3 py-1 rounded-md transition-all ${faqFilter === 'reviewer' ? 'bg-indigo-600 text-white font-bold' : 'text-neutral-500'}`}
                  >
                    🔍 Reviewer App
                  </button>
                </div>

                <button
                  onClick={() => {
                    setEditingFaq({ target: 'seller', q: '', a: '' });
                    setFaqModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <Plus size={16} />
                  Add New FAQ
                </button>
              </div>
            </div>

            {faqs.length === 0 ? (
              <div className="text-center py-10 text-neutral-400 text-sm">
                No FAQs created yet. Click "Add New FAQ" to create one.
              </div>
            ) : (
              <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
                {faqs
                  .filter((faq: any) => {
                    if (faqFilter === 'ALL') return true;
                    const tgt = (faq.target || 'all').toLowerCase();
                    return tgt === 'all' || tgt === faqFilter;
                  })
                  .map((faq: any) => {
                    const tgt = (faq.target || 'all').toLowerCase();
                    return (
                      <div key={faq.id} className="py-4 flex items-start justify-between gap-4">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                              tgt === 'seller'
                                ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                                : tgt === 'reviewer'
                                ? 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                                : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                            }`}>
                              {tgt === 'seller' ? '🛍️ Seller App' : tgt === 'reviewer' ? '🔍 Reviewer App' : '🌐 All Apps'}
                            </span>
                            <h4 className="text-sm font-bold text-neutral-900 dark:text-white">{faq.q}</h4>
                          </div>
                          <p className="text-xs text-neutral-600 dark:text-neutral-400 pl-1 mt-1">{faq.a}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingFaq(faq);
                              setFaqModalOpen(true);
                            }}
                            className="p-1.5 rounded text-neutral-500 hover:text-amber-500 hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors"
                            title="Edit FAQ"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteFaq(faq.id)}
                            className="p-1.5 rounded text-neutral-500 hover:text-red-500 hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors"
                            title="Delete FAQ"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal for Add / Edit FAQ */}
      {faqModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/30 dark:bg-black/50 p-4">
          <div className="bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
              {editingFaq.id ? 'Edit FAQ Item' : 'Create New FAQ Item'}
            </h3>

            <form onSubmit={handleSaveFaq} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Target Mobile Application
                </label>
                <select
                  value={editingFaq.target || 'seller'}
                  onChange={(e) => setEditingFaq({ ...editingFaq, target: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white font-semibold"
                >
                  <option value="seller">🛍️ Seller Mobile App Only</option>
                  <option value="reviewer">🔍 Reviewer Mobile App Only</option>
                  <option value="all">🌐 Both Seller & Reviewer Apps</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Question
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. How do seller payouts get released?"
                  value={editingFaq.q}
                  onChange={(e) => setEditingFaq({ ...editingFaq, q: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Detailed Answer
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter clear, helpful answer text..."
                  value={editingFaq.a}
                  onChange={(e) => setEditingFaq({ ...editingFaq, a: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-neutral-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFaqModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-neutral-700 dark:text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow"
                >
                  {saving ? 'Saving...' : 'Save FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
