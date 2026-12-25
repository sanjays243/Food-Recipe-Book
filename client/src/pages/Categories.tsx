import { useEffect, useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, X, ArrowRight, ChefHat, Search } from 'lucide-react';
import { api } from '../api';
import type { Category } from '../types';

const ORDER = [
  'pudding',
  'desserts',
  'mousse',
  'sandwiches',
  'burgers',
  'pizza',
  'pasta-and-noodles',
  'beverages-and-drinks',
  'snacks-and-starters',
  'breakfast',
  'wraps-and-rolls',
  'cakes-and-bakery',
  'street-food',
  'rice-and-main-course',
  'ice-cream',
  'shakes-and-smoothies',
  'salads',
  'soups',
  'indian-sweets',
  'other-foods',
];

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const data = await api.getCategories();
    const sorted = [...data].sort((a, b) => {
      const ia = ORDER.indexOf(a.slug);
      const ib = ORDER.indexOf(b.slug);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.name.localeCompare(b.name);
    });
    setCategories(sorted);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.createCategory({ name, description, imageUrl });
      setName('');
      setDescription('');
      setImageUrl('');
      setShowForm(false);
      load();
    } catch (err) {
      setError(String(err));
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`Delete "${catName}"? Any recipes inside will be moved to Other Foods.`)) return;
    await api.deleteCategory(id);
    load();
  };

  const filteredCategories = categories.filter(
    (cat) =>
      cat.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      (cat.description || '').toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative max-w-2xl">
        <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search categories (e.g., Pudding, Pizza, Indian Sweets)..."
          className="w-full pl-11 pr-10 py-2.5 rounded-full bg-white border border-sand text-sm text-espresso placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-terracotta shadow-sm"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-espresso"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Header matching the Warm Cafe mockup */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-terracotta/15 text-terracotta flex items-center justify-center shrink-0">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-espresso">Food Categories</h1>
            <p className="text-sm text-muted">
              Browse recipes strictly organized into {categories.length} separate categories.
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center justify-center gap-2 bg-terracotta text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-terracotta-dark shadow-sm transition"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Add Category'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-sand p-6 space-y-4 shadow-sm">
          <h2 className="font-serif text-xl font-semibold text-espresso">Create Custom Category</h2>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Category name (e.g., Waffles)"
              className="px-4 py-2.5 rounded-xl border border-sand focus:outline-none focus:ring-2 focus:ring-terracotta"
            />
            <input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Cover image URL (optional)"
              className="px-4 py-2.5 rounded-xl border border-sand focus:outline-none focus:ring-2 focus:ring-terracotta"
            />
          </div>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (optional)"
            className="w-full px-4 py-2.5 rounded-xl border border-sand focus:outline-none focus:ring-2 focus:ring-terracotta"
          />
          <button
            type="submit"
            className="bg-espresso text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-terracotta transition"
          >
            Save Category
          </button>
        </form>
      )}

      {/* 4-column numbered category cards */}
      {filteredCategories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand p-10 text-center text-muted text-sm">
          No categories found for &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredCategories.map((cat) => {
          const originalIdx = categories.findIndex((c) => c._id === cat._id);
          return (
          <div
            key={cat._id}
            className="group bg-white rounded-2xl border border-sand overflow-hidden shadow-sm hover:shadow-md hover:border-terracotta/40 transition-all flex flex-col"
          >
            <Link to={`/categories/${cat.slug}`} className="block relative aspect-[16/10] bg-sand overflow-hidden">
              {cat.imageUrl && (
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              )}
            </Link>
            <div className="px-4 py-3.5 flex items-center justify-between gap-2">
              <Link to={`/categories/${cat.slug}`} className="flex-1 min-w-0">
                <h3 className="font-semibold text-[15px] text-espresso truncate group-hover:text-terracotta">
                  {originalIdx + 1}. {cat.name}
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  {cat.recipeCount ?? 0} {cat.recipeCount === 1 ? 'recipe' : 'recipes'}
                </p>
              </Link>
              <div className="flex items-center gap-1.5 shrink-0">
                {!cat.isDefault && (
                  <button
                    onClick={() => handleDelete(cat._id, cat.name)}
                    className="p-1.5 text-muted/60 hover:text-red-600 rounded-full transition"
                    title="Delete custom category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <Link
                  to={`/categories/${cat.slug}`}
                  aria-label={`Open ${cat.name}`}
                  className="w-8 h-8 rounded-full bg-terracotta text-white flex items-center justify-center group-hover:bg-terracotta-dark transition"
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
