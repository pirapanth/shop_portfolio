import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Header } from './Header';
import { CategoryGrid } from './CategoryGrid';
import { CategoryItems } from './CategoryItems';
import { ItemDetail } from './ItemDetail';
import { IntroVideo } from './IntroVideo';
import { SHOP_INFO } from '../data/productData';
import { fetchCategories, fetchItems } from '../services/catalogService';
import { EgyptianDivider } from './EgyptianOrnaments';

export function PublicCatalog() {
  const [introDone, setIntroDone] = useState(false);
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedItemId, setSelectedItemId] = useState(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cats, loadedItems] = await Promise.all([fetchCategories(), fetchItems()]);
      setCategories(cats);
      setItems(loadedItems);
    } catch (err) {
      setError(err.message || 'Could not load catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId) || null;
  const selectedItem = items.find((i) => i.id === selectedItemId) || null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (category) => {
    setSelectedCategoryId(category.id);
    setSelectedItemId(null);
    scrollToTop();
  };

  const handleSelectItem = (item) => {
    setSelectedItemId(item.id);
    scrollToTop();
  };

  const handleBackToCategories = () => {
    setSelectedItemId(null);
    setSelectedCategoryId(null);
    scrollToTop();
  };

  const handleBackToCategoryItems = () => {
    setSelectedItemId(null);
    scrollToTop();
  };

  const categoryItems = selectedCategory
    ? items.filter((item) => item.category_id === selectedCategory.id)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8EBC6] text-[#1A120B]">
      {!introDone && <IntroVideo onComplete={() => setIntroDone(true)} />}

      <div
        className={`flex-1 flex flex-col transition-opacity duration-700 ease-out ${
          introDone ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Home View shows Shop Header + Categories Grid */}
        {!selectedCategory && !selectedItem && (
          <main className="flex-1">
            <Header shopInfo={SHOP_INFO} />

            {loading ? (
              <div className="max-w-5xl mx-auto px-4 py-12">
                <div className="neon-card rounded-2xl p-8 flex items-center justify-center gap-3 text-sm font-semibold text-[#1A120B]">
                  <Loader2 className="w-5 h-5 animate-spin text-[#9A7225]" />
                  <span>Loading collections...</span>
                </div>
              </div>
            ) : error ? (
              <div className="max-w-5xl mx-auto px-4 py-8">
                <div className="neon-card rounded-2xl p-6 text-center space-y-3">
                  <AlertCircle className="w-8 h-8 mx-auto text-red-700" />
                  <p className="font-bold text-sm text-[#1A120B]">{error}</p>
                  <button
                    type="button"
                    onClick={loadCatalog}
                    className="neon-btn-dark inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry</span>
                  </button>
                </div>
              </div>
            ) : (
              <CategoryGrid
                categories={categories}
                items={items}
                onSelectCategory={handleSelectCategory}
              />
            )}
          </main>
        )}

        {/* Category Items View */}
        {selectedCategory && !selectedItem && (
          <main className="flex-1">
            <CategoryItems
              category={selectedCategory}
              items={categoryItems}
              onBack={handleBackToCategories}
              onSelectItem={handleSelectItem}
            />
          </main>
        )}

        {/* Item Details View */}
        {selectedItem && (
          <main className="flex-1">
            <ItemDetail
              item={selectedItem}
              category={selectedCategory || categories.find((c) => c.id === selectedItem.category_id)}
              onBack={handleBackToCategoryItems}
            />
          </main>
        )}

        {/* Clean Public Footer (strictly zero links or references to /dashboard) */}
        <footer className="py-6 px-4 text-center text-xs text-[#5C4424] border-t border-[#9A7225]/50">
          <EgyptianDivider className="mb-3" />
          <p className="font-display font-semibold tracking-wider uppercase text-[#1A120B]">
            © {new Date().getFullYear()} {SHOP_INFO.name} · Custom Gifts &amp; Printing Studio
          </p>
        </footer>
      </div>
    </div>
  );
}
