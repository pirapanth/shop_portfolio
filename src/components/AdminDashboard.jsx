import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ExternalLink,
  Plus,
  Trash2,
  Pencil,
  Upload,
  X,
  Star,
  CheckCircle2,
  AlertCircle,
  FolderPlus,
  RefreshCw,
  Search,
  Package,
  Loader2,
} from 'lucide-react';
import { SafeImage } from './SafeImage';
import { EgyptianCorners } from './EgyptianOrnaments';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  fetchCategories,
  fetchItems,
  createCategory,
  createItem,
  updateItem,
  deleteItemById,
  uploadImagesToDrive,
  formatLKR,
} from '../services/catalogService';

const CREATE_NEW_CAT_VALUE = '__create_new__';

export function AdminDashboard() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  // Item form state
  const [editingId, setEditingId] = useState(null);
  const [itemName, setItemName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [details, setDetails] = useState('');
  const [imageEntries, setImageEntries] = useState([]);
  const [itemBusyLabel, setItemBusyLabel] = useState('');

  // Inline "+ Create New Category" state
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatFile, setNewCatFile] = useState(null);
  const [newCatPreview, setNewCatPreview] = useState('');
  const [catBusyLabel, setCatBusyLabel] = useState('');

  // Inventory filter & search
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  // Status banner
  const [status, setStatus] = useState(null);
  const objectUrlsRef = useRef(new Set());

  const trackObjectUrl = (url) => {
    if (url && url.startsWith('blob:')) {
      objectUrlsRef.current.add(url);
    }
    return url;
  };

  const revokeObjectUrl = (url) => {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  };

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current.clear();
    };
  }, []);

  const showStatus = (type, text) => {
    setStatus({ type, text });
    window.setTimeout(() => {
      setStatus((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [cats, loadedItems] = await Promise.all([fetchCategories(), fetchItems()]);
      setCategories(cats);
      setItems(loadedItems);
      setCategoryId((prev) => {
        if (prev && cats.some((c) => c.id === prev)) return prev;
        return cats[0]?.id || '';
      });
    } catch (err) {
      showStatus('error', err.message || 'Failed to load catalog data from Supabase.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCategorySelectChange = (e) => {
    const val = e.target.value;
    if (val === CREATE_NEW_CAT_VALUE) {
      setShowNewCategory(true);
    } else {
      setShowNewCategory(false);
      setCategoryId(val);
    }
  };

  const handleCategoryFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (newCatPreview) revokeObjectUrl(newCatPreview);
    const preview = trackObjectUrl(URL.createObjectURL(file));
    setNewCatFile(file);
    setNewCatPreview(preview);
    e.target.value = '';
  };

  const handleSaveNewCategory = async () => {
    if (!isSupabaseConfigured) {
      showStatus('error', 'Supabase is not configured. Check your .env file.');
      return;
    }
    if (!newCatName.trim()) {
      showStatus('error', 'Please enter a name for the new category.');
      return;
    }
    if (!newCatFile) {
      showStatus('error', 'Please select a cover image file.');
      return;
    }

    try {
      setCatBusyLabel('Uploading category image to Google Drive...');
      const urls = await uploadImagesToDrive([newCatFile]);

      setCatBusyLabel('Saving category to Supabase...');
      const created = await createCategory({
        name: newCatName,
        cover_image: urls[0],
      });

      const updated = await fetchCategories();
      setCategories(updated);
      setCategoryId(created.id);
      setShowNewCategory(false);
      setNewCatName('');
      setNewCatFile(null);
      if (newCatPreview) {
        revokeObjectUrl(newCatPreview);
        setNewCatPreview('');
      }
      showStatus('success', `Category "${created.name}" created and selected.`);
    } catch (err) {
      showStatus('error', err.message || 'Failed to create category.');
    } finally {
      setCatBusyLabel('');
    }
  };

  const handleItemFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newEntries = files.map((file, i) => ({
      id: `local-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      previewUrl: trackObjectUrl(URL.createObjectURL(file)),
    }));

    setImageEntries((prev) => [...prev, ...newEntries]);
    e.target.value = '';
  };

  const handleSetMainImage = (index) => {
    if (index === 0) return;
    setImageEntries((prev) => {
      const chosen = prev[index];
      const rest = prev.filter((_, i) => i !== index);
      return [chosen, ...rest];
    });
  };

  const handleRemoveImage = (index) => {
    setImageEntries((prev) => {
      const target = prev[index];
      if (target?.previewUrl) revokeObjectUrl(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const resetForm = () => {
    imageEntries.forEach((entry) => {
      if (entry.previewUrl) revokeObjectUrl(entry.previewUrl);
    });
    setEditingId(null);
    setItemName('');
    setPrice('');
    setDetails('');
    setImageEntries([]);
    if (!categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  };

  const handleSubmitItem = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      showStatus('error', 'Supabase is not configured. Check your .env file.');
      return;
    }
    if (!itemName.trim()) {
      showStatus('error', 'Item Name is required.');
      return;
    }
    if (!categoryId) {
      showStatus('error', 'Please select or create a category first.');
      return;
    }
    if (!price || Number(price) <= 0) {
      showStatus('error', 'Please enter a valid price in Rs.');
      return;
    }
    if (imageEntries.length === 0) {
      showStatus('error', 'Please select at least one product image file.');
      return;
    }

    try {
      const pendingFiles = imageEntries.filter((entry) => entry.file).map((entry) => entry.file);
      let uploadedUrls = [];

      if (pendingFiles.length > 0) {
        setItemBusyLabel(
          `Uploading ${pendingFiles.length} ${pendingFiles.length === 1 ? 'image' : 'images'} to Google Drive...`
        );
        uploadedUrls = await uploadImagesToDrive(pendingFiles);
      }

      let uploadCursor = 0;
      const finalUrls = imageEntries
        .map((entry) => {
          if (entry.file) {
            const url = uploadedUrls[uploadCursor];
            uploadCursor += 1;
            return url;
          }
          return entry.uploadedUrl;
        })
        .filter(Boolean);

      if (finalUrls.length === 0) {
        throw new Error('No image URLs available to save.');
      }

      if (editingId) {
        setItemBusyLabel('Updating item in Supabase...');
        await updateItem(editingId, {
          name: itemName,
          category_id: categoryId,
          price: Number(price),
          details,
          images: finalUrls,
        });
        showStatus('success', `Updated "${itemName.trim()}".`);
      } else {
        setItemBusyLabel('Saving item to Supabase...');
        await createItem({
          name: itemName,
          category_id: categoryId,
          price: Number(price),
          details,
          images: finalUrls,
        });
        showStatus('success', `Added "${itemName.trim()}" to catalog.`);
      }

      const updatedItems = await fetchItems();
      setItems(updatedItems);
      resetForm();
    } catch (err) {
      showStatus('error', err.message || 'Could not save item.');
    } finally {
      setItemBusyLabel('');
    }
  };

  const handleStartEdit = (item) => {
    resetForm();
    setEditingId(item.id);
    setItemName(item.name);
    setCategoryId(item.category_id);
    setPrice(String(item.price));
    setDetails(item.details || '');
    const existingEntries = (Array.isArray(item.images) ? item.images : [])
      .filter(Boolean)
      .map((url, idx) => ({
        id: `existing-${item.id}-${idx}`,
        previewUrl: url,
        uploadedUrl: url,
      }));
    setImageEntries(existingEntries);
    setShowNewCategory(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteItem = async (item) => {
    try {
      setDeletingId(item.id);
      await deleteItemById(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      if (editingId === item.id) {
        resetForm();
      }
      showStatus('success', `Deleted "${item.name}".`);
    } catch (err) {
      showStatus('error', err.message || 'Failed to delete item.');
    } finally {
      setDeletingId(null);
    }
  };

  const getCategoryName = (catId) =>
    categories.find((c) => c.id === catId)?.name || 'Uncategorized';

  const filteredItems = items.filter((item) => {
    const matchesCat = filterCategory === 'all' || item.category_id === filterCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchesCat && matchesSearch;
  });

  const inputBaseClass =
    'w-full rounded-xl bg-transparent border-2 border-[#9A7225] px-3.5 py-2.5 text-sm font-medium text-[#1A120B] placeholder:text-[#5C4424]/60 focus:outline-none focus:border-[#ff4000]';

  const isCategoryBusy = Boolean(catBusyLabel);
  const isItemBusy = Boolean(itemBusyLabel);

  return (
    <div className="min-h-screen bg-[#F8EBC6] text-[#1A120B] pb-16">
      {/* Top Admin Header */}
      <header className="px-4 pt-6 pb-5">
        <div className="max-w-6xl mx-auto neon-card rounded-2xl px-5 py-5 sm:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <EgyptianCorners />
          <div>
            <span className="neon-pill inline-block px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C4424] mb-1.5">
              Royal Scribes&apos; Chamber · Admin
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#1A120B]">
              Rish Creations Catalog Manager
            </h1>
            <p className="text-xs sm:text-sm text-[#5C4424] mt-0.5">
              {categories.length} Categories · {items.length} Total Products · Supabase &amp; Google Drive
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={loadData}
              disabled={loading || !isSupabaseConfigured}
              className="neon-pill inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer hover:border-[#ff4000] active:border-[#ff4000] transition disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#9A7225] ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="neon-btn-dark inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold"
            >
              <span>View Live Shop</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Supabase Missing Env Alert */}
      {!isSupabaseConfigured && (
        <div className="max-w-6xl mx-auto px-4 mb-5">
          <div className="neon-card rounded-2xl px-4 py-3.5 flex items-start gap-3 text-sm font-semibold">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-700 mt-0.5" />
            <div className="text-[#1A120B]">
              <p className="font-bold">Supabase is not configured</p>
              <p className="text-xs font-medium text-[#5C4424] mt-0.5">
                Add <code className="font-bold">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-bold">VITE_SUPABASE_ANON_KEY</code> to your{' '}
                <code className="font-bold">.env</code> file and restart the dev server.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Status Toast / Alert */}
      {status && (
        <div className="max-w-6xl mx-auto px-4 mb-5">
          <div className="neon-card rounded-2xl px-4 py-3 flex items-center gap-2.5 text-sm font-semibold">
            {status.type === 'error' ? (
              <AlertCircle className="w-5 h-5 shrink-0 text-red-700" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-[#ff4000]" />
            )}
            <span className="text-[#1A120B]">{status.text}</span>
          </div>
        </div>
      )}

      {/* Main Content Grid: Form + Existing Items */}
      <main className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left: Add / Edit Item Form */}
        <section className="lg:col-span-5 neon-card rounded-2xl p-5 sm:p-6">
          <EgyptianCorners />
          <div className="flex items-center justify-between gap-2 mb-4 pb-2 border-b border-[#9A7225]/45">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#1A120B]">
              {editingId ? 'Edit Gift Item' : 'Add New Gift Item'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                disabled={isItemBusy}
                className="neon-pill px-3 py-1 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitItem} className="space-y-4">
            {/* Item Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#5C4424] mb-1.5">
                Item Name *
              </label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g., Custom Spotify Acrylic Frame"
                className={inputBaseClass}
              />
            </div>

            {/* Category Select + Inline Create New Category */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#5C4424] mb-1.5">
                Item Category *
              </label>
              <select
                value={showNewCategory ? CREATE_NEW_CAT_VALUE : categoryId}
                onChange={handleCategorySelectChange}
                className={`${inputBaseClass} bg-[#F8EBC6] font-semibold cursor-pointer`}
              >
                {categories.length === 0 && (
                  <option value="" className="bg-[#F8EBC6] text-[#1A120B]">
                    Select or create a category...
                  </option>
                )}
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#F8EBC6] text-[#1A120B]">
                    {cat.name}
                  </option>
                ))}
                <option value={CREATE_NEW_CAT_VALUE} className="bg-[#F8EBC6] text-[#ff4000]">
                  + Create New Category
                </option>
              </select>

              {/* Inline Create Category Drawer (border-only) */}
              {showNewCategory && (
                <div className="mt-3 rounded-xl border-2 border-[#9A7225] p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C4424]">
                      <FolderPlus className="w-4 h-4 text-[#9A7225]" />
                      <span>New Category</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNewCategory(false)}
                      disabled={isCategoryBusy}
                      className="text-xs font-bold text-[#1A120B] underline cursor-pointer disabled:opacity-60"
                    >
                      Close
                    </button>
                  </div>

                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New Category Name (e.g., Frames)"
                    className={inputBaseClass}
                  />

                  <div className="space-y-2">
                    <label
                      className={`flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-[#9A7225] px-3 py-2.5 text-xs font-bold text-[#1A120B] cursor-pointer hover:border-[#ff4000] active:border-[#ff4000] transition ${
                        isCategoryBusy ? 'opacity-60 pointer-events-none' : ''
                      }`}
                    >
                      <Upload className="w-4 h-4 text-[#9A7225]" />
                      <span>
                        {newCatFile ? `Selected: ${newCatFile.name}` : 'Select Category Cover Image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCategoryFileChange}
                        disabled={isCategoryBusy}
                        className="hidden"
                      />
                    </label>

                    {newCatPreview && (
                      <div className="flex items-center gap-2.5">
                        <img
                          src={newCatPreview}
                          alt="Category cover preview"
                          className="w-12 h-12 rounded-lg object-cover border border-[#9A7225]"
                        />
                        <span className="text-[11px] font-medium text-[#5C4424]">
                          Ready to upload on Save
                        </span>
                      </div>
                    )}
                  </div>

                  {isCategoryBusy && (
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1A120B]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#9A7225]" />
                      <span>{catBusyLabel}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isCategoryBusy || !isSupabaseConfigured}
                    onClick={handleSaveNewCategory}
                    className="neon-btn-dark w-full py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
                  >
                    {isCategoryBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isCategoryBusy ? 'Processing...' : 'Create Category'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Price (LKR) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-[0.14em] text-[#5C4424]">
                  Price (LKR) *
                </label>
                {price && Number(price) > 0 && (
                  <span className="neon-pill px-2.5 py-0.5 rounded-full text-xs font-bold">
                    {formatLKR(price)}
                  </span>
                )}
              </div>
              <input
                type="number"
                min="0"
                step="50"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., 2500"
                className={inputBaseClass}
              />
            </div>

            {/* Item Details */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#5C4424] mb-1.5">
                Item Details
              </label>
              <textarea
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe sizes, materials, customization notes, production time..."
                className={`${inputBaseClass} resize-y`}
              />
            </div>

            {/* Product Image Files */}
            <div className="pt-3 border-t border-[#9A7225]/45 space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#5C4424]">
                  Product Images *
                </label>
                <p className="text-[11px] text-[#5C4424] mt-0.5">
                  Select one or more image files. On submit, files are uploaded to Google Drive and saved to Supabase (`images[0]` is Main).
                </p>
              </div>

              <label
                className={`flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-[#9A7225] px-4 py-3 text-xs font-bold text-[#1A120B] cursor-pointer hover:border-[#ff4000] active:border-[#ff4000] transition ${
                  isItemBusy ? 'opacity-60 pointer-events-none' : ''
                }`}
              >
                <Upload className="w-4 h-4 text-[#9A7225]" />
                <span>Select Product Images (Multiple)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleItemFilesChange}
                  disabled={isItemBusy}
                  className="hidden"
                />
              </label>

              {/* Thumbnail Previews with Main Badge & Remove */}
              {imageEntries.length > 0 && (
                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  {imageEntries.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="relative group rounded-lg overflow-hidden border-2 border-[#9A7225] aspect-square"
                    >
                      {entry.file ? (
                        <img
                          src={entry.previewUrl}
                          alt={`Selected ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <SafeImage
                          src={entry.previewUrl}
                          alt={`Saved ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      )}

                      {idx === 0 ? (
                        <span className="absolute top-1.5 left-1.5 bg-[#1A120B] text-[#F8EBC6] px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          Main
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetMainImage(idx)}
                          disabled={isItemBusy}
                          className="absolute bottom-1.5 left-1.5 bg-[#F8EBC6]/95 text-[#1A120B] border border-[#9A7225] px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer shadow disabled:opacity-60"
                        >
                          Set Main
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        disabled={isItemBusy}
                        aria-label="Remove image"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#1A120B] text-[#F8EBC6] border border-[#9A7225] flex items-center justify-center cursor-pointer shadow disabled:opacity-60"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {isItemBusy && (
              <div className="rounded-xl border border-[#9A7225] px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-[#1A120B]">
                <Loader2 className="w-4 h-4 animate-spin shrink-0 text-[#9A7225]" />
                <span>{itemBusyLabel}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isItemBusy || !isSupabaseConfigured}
              className="neon-btn-dark w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isItemBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>
                {isItemBusy
                  ? 'Uploading & Saving...'
                  : editingId
                    ? 'Save Item Changes'
                    : 'Publish Item to Catalog'}
              </span>
            </button>
          </form>
        </section>

        {/* Right: Existing Items Inventory Management */}
        <section className="lg:col-span-7 neon-card rounded-2xl p-5 sm:p-6">
          <EgyptianCorners />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-2 border-b border-[#9A7225]/45">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-[#1A120B]">
                Existing Catalog Items
              </h2>
              <p className="text-xs text-[#5C4424]">
                Filter by category, edit details, or delete items from Supabase
              </p>
            </div>
            <span className="neon-pill self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold">
              Showing {filteredItems.length} of {items.length}
            </span>
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row gap-2.5 mb-5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9A7225]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search items by name..."
                className="w-full rounded-xl bg-transparent border-2 border-[#9A7225] pl-9 pr-3 py-2 text-sm font-medium text-[#1A120B] placeholder:text-[#5C4424]/60 focus:outline-none focus:border-[#ff4000]"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="rounded-xl bg-[#F8EBC6] border-2 border-[#9A7225] px-3 py-2 text-sm font-semibold text-[#1A120B] focus:outline-none focus:border-[#ff4000] cursor-pointer"
            >
              <option value="all" className="bg-[#F8EBC6] text-[#1A120B]">
                All Categories ({items.length})
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#F8EBC6] text-[#1A120B]">
                  {cat.name} ({items.filter((i) => i.category_id === cat.id).length})
                </option>
              ))}
            </select>
          </div>

          {/* Items List (border-only cards, zero background fill) */}
          {loading ? (
            <div className="rounded-xl border-2 border-[#9A7225] p-8 flex items-center justify-center gap-2.5 text-sm font-semibold text-[#1A120B]">
              <Loader2 className="w-5 h-5 animate-spin text-[#9A7225]" />
              <span>Loading catalog from Supabase...</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-xl border-2 border-[#9A7225] p-8 text-center">
              <Package className="w-9 h-9 mx-auto mb-2 text-[#9A7225]" />
              <p className="font-bold text-sm text-[#1A120B]">No matching items found</p>
              <p className="text-xs text-[#5C4424] mt-0.5">
                {isSupabaseConfigured
                  ? 'Add a new item using the form or clear your filter.'
                  : 'Configure Supabase in .env to load and manage items.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item) => {
                const totalPhotos = item.images?.length || 0;
                const isBeingEdited = editingId === item.id;
                const isDeleting = deletingId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border-2 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center gap-3.5 transition ${
                      isBeingEdited
                        ? 'border-[#ff4000] ring-2 ring-[#ff4000]'
                        : 'border-[#9A7225]'
                    }`}
                  >
                    <div className="w-full sm:w-20 h-36 sm:h-20 rounded-lg overflow-hidden shrink-0 border border-[#9A7225]">
                      <SafeImage
                        src={item.images?.[0]}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="neon-pill px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                          {getCategoryName(item.category_id)}
                        </span>
                        <span className="text-[11px] font-semibold text-[#5C4424]">
                          {totalPhotos} {totalPhotos === 1 ? 'photo' : 'photos'}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#1A120B] truncate">
                        {item.name}
                      </h3>
                      <p className="text-sm font-extrabold text-[#5C4424] mt-0.5">
                        {formatLKR(item.price)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        className="neon-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDeleteItem(item)}
                        className="neon-btn-dark inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
                      >
                        {isDeleting ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
