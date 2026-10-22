import React, { useState, useEffect } from 'react';
import { Settings, Plus, Edit2, Trash2, Tag, Loader2, Check, X, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { NavigationTab, MetadataOption } from '../../types';
import { fetchMetadataApi, createMetadataApi, updateMetadataApi, deleteMetadataApi } from '../../services/api';
import { ConfirmationModal } from '../../components/forms/FormComponents';
import { toast } from 'sonner';

interface Props {
  setCurrentTab: (tab: NavigationTab) => void;
}

export function MetadataSettingsPage({ setCurrentTab }: Props) {
  const [metadata, setMetadata] = useState<MetadataOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'category' | 'medium' | 'condition'>('category');
  
  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{ label: string; value: string; imageUrl: string; isActive: boolean }>({ label: '', value: '', imageUrl: '', isActive: true });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  
  const [deleteModalId, setDeleteModalId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination & Search
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    loadMetadata();
  }, [activeTab, currentPage, debouncedQuery]);

  const loadMetadata = async () => {
    setLoading(true);
    try {
      const res = await fetchMetadataApi(activeTab, currentPage, 10, debouncedQuery);
      if (res.success && res.data) {
        setMetadata(res.data);
        if (res.pagination) {
          setTotalPages(res.pagination.pages);
        }
      } else {
        toast.error('Failed to load metadata');
      }
    } catch (e) {
      toast.error('Network error loading metadata');
    } finally {
      setLoading(false);
    }
  };

  const filteredMetadata = metadata;

  const openModal = (item?: MetadataOption) => {
    if (item) {
      setEditingId(item._id);
      setFormData({ label: item.label, value: item.value, imageUrl: item.imageUrl || '', isActive: item.isActive });
    } else {
      setEditingId(null);
      setFormData({ label: '', value: '', imageUrl: '', isActive: true });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ label: '', value: '', imageUrl: '', isActive: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!formData.label) {
      setFormError('Name is required');
      return;
    }
    
    setIsSubmitting(true);
    try {
      if (editingId) {
        const res = await updateMetadataApi(editingId, formData);
        if (res.success) {
          toast.success('Updated successfully');
          loadMetadata();
          closeModal();
        } else {
          toast.error(res.message || 'Update failed');
        }
      } else {
        const res = await createMetadataApi({ ...formData, type: activeTab });
        if (res.success) {
          toast.success('Created successfully');
          loadMetadata();
          closeModal();
        } else {
          toast.error(res.message || 'Creation failed');
        }
      }
    } catch (e) {
      toast.error('Network error saving metadata');
    } finally {
      setIsSubmitting(false);
    }
  };

  const executeDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      const res = await deleteMetadataApi(id);
      if (res.success) {
        toast.success('Deleted successfully');
        loadMetadata();
      } else {
        toast.error(res.message || 'Failed to delete');
      }
    } catch (e) {
      toast.error('Network error during deletion');
    } finally {
      setIsDeleting(false);
      setDeleteModalId(null);
    }
  };

  const getTabLabel = (tab: string) => {
    if (tab === 'category') return 'Art Categories';
    if (tab === 'medium') return 'Medium & Technique';
    if (tab === 'condition') return 'Physical Condition';
    return '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-neutral-900 dark:text-white">System Metadata</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Manage dropdown options for the Seller App forms.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2 bg-gold-500 text-white rounded-lg hover:bg-gold-600 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add New {getTabLabel(activeTab).split(' ')[0]}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex overflow-x-auto bg-surface-dark/5 dark:bg-surface-darkBg/50 p-1 rounded-xl w-full md:w-auto">
          {(['category', 'medium', 'condition'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setCurrentPage(1);
              }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
              activeTab === tab 
                ? 'bg-white dark:bg-zinc-900 text-gold-600 dark:text-gold-400 shadow-sm' 
                : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-300'
            }`}
          >
            <Tag className="w-4 h-4" />
            {getTabLabel(tab)}
          </button>
        ))}
        </div>
        <div className="relative w-full md:w-64 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${getTabLabel(activeTab).toLowerCase()}...`}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 text-neutral-900 dark:text-white"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-surface-darkCard rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-neutral-500">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500 mb-4" />
            <p>Loading metadata options...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-50 dark:bg-neutral-900/50 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-xs uppercase tracking-wider">
                  {activeTab === 'category' && <th className="p-4 font-semibold w-16">Image</th>}
                  <th className="p-4 font-semibold">Name</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {filteredMetadata.length === 0 ? (
                  <tr>
                    <td colSpan={activeTab === 'category' ? 3 : 2} className="p-8 text-center text-neutral-500">
                      No options found for this category.
                    </td>
                  </tr>
                ) : (
                  filteredMetadata.map(item => (
                    <tr key={item._id} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors">
                      {activeTab === 'category' && (
                        <td className="p-4">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.label} className="w-10 h-10 object-cover rounded-lg border border-neutral-200 dark:border-neutral-700" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-xs text-neutral-400 font-semibold">
                              No Img
                            </div>
                          )}
                        </td>
                      )}
                      <td className="p-4 font-medium text-neutral-900 dark:text-white">{item.label}</td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => openModal(item)}
                            className="p-2 text-neutral-400 hover:text-gold-600 hover:bg-gold-50 dark:hover:bg-gold-900/20 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => setDeleteModalId(item._id)}
                            className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <span className="text-xs text-neutral-500">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 disabled:opacity-50 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 disabled:opacity-50 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center">
              <h3 className="font-semibold text-lg text-neutral-900 dark:text-white">
                {editingId ? 'Edit Option' : `Add ${getTabLabel(activeTab).split(' ')[0]}`}
              </h3>
              <button onClick={closeModal} className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.label}
                  onChange={(e) => {
                    const label = e.target.value;
                    setFormData({ ...formData, label, value: label, isActive: true });
                  }}
                  className={`w-full px-4 py-2 rounded-lg border ${formError ? 'border-red-500 focus:ring-red-500' : 'border-neutral-300 dark:border-neutral-700 focus:ring-gold-500'} bg-transparent text-neutral-900 dark:text-white focus:outline-none focus:ring-2`}
                  placeholder={`e.g. ${activeTab === 'category' ? 'Oil Paintings' : 'Oil on Canvas'}`}
                />
                {formError && (
                  <p className="text-red-500 text-xs mt-1 font-medium">{formError}</p>
                )}
              </div>

              {activeTab === 'category' && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Category Image File
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      accept="image/*"
                      id="category-file-input"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <label
                      htmlFor="category-file-input"
                      className="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-gold-500 bg-gold-500/10 text-gold-600 dark:text-gold-400 hover:bg-gold-500/20 text-sm font-medium transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Select Image File
                    </label>
                    {formData.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                        className="text-xs text-red-500 hover:underline"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>

                  {formData.imageUrl ? (
                    <div className="mt-3 flex items-center gap-3 p-2 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg border border-neutral-200 dark:border-neutral-700">
                      <img src={formData.imageUrl} alt="Selected Preview" className="w-14 h-14 object-cover rounded-md border border-neutral-200 dark:border-neutral-700" />
                      <div>
                        <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Image Selected</p>
                        <p className="text-[11px] text-neutral-500">Ready to save with category</p>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-neutral-100 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg font-medium text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg font-medium bg-gold-500 text-white hover:bg-gold-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  {editingId ? 'Save Changes' : 'Create Option'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deleteModalId}
        onClose={() => !isDeleting && setDeleteModalId(null)}
        onConfirm={() => deleteModalId && executeDelete(deleteModalId)}
        title="Delete Metadata Option"
        message="Are you sure you want to delete this option? This action cannot be undone and may affect items currently using this option."
        confirmLabel="Yes, Delete it"
        isDanger={true}
        loading={isDeleting}
      />
    </div>
  );
}
