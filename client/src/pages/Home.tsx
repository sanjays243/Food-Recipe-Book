import { useEffect, useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Plus, ArrowRight, Heart, Clock, Flame, Eye } from 'lucide-react';
import { api } from '../api';
import type { Category, Recipe } from '../types';
import { RecipeCard } from '../components/RecipeCard';

export function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentlyAdded, setRecentlyAdded] = useState<Recipe[]>([]);
  const [favourites, setFavourites] = useState<Recipe[]>([]);
  const [popular, setPopular] = useState<Recipe[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Recipe[]>([]);
  const [stats, setStats] = useState({ totalRecipes: 0, totalCategories: 0 });
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [home, cats] = await Promise.all([api.getHome(), api.getCategories()]);
      setRecentlyAdded(home.recentlyAdded);
      setFavourites(home.favourites);
      setPopular(home.popular);
      setRecentlyViewed(home.recentlyViewed);
      setStats(home.stats);
      setCategories(cats.slice(0, 10));
    } catch (err) {
      setError(String(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/recipes?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleToggle = async (id: string, field: 'isFavourite' | 'isBookmarked') => {
    await api.toggleRecipe(id, field);
    load();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}" permanently?`)) return;
    await api.deleteRecipe(id);
    load();
  };

  return (
    <div className="space-y-10">
      {/* Welcome Hero */}
      <section className="relative rounded-3xl bg-espresso text-white p-8 md:p-12 overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <p className="text-terracotta text-sm font-semibold uppercase tracking-wider mb-2">
            Personal Digital Cookbook
          </p>
          <h1 className="font-serif text-3xl md:text-5xl font-bold leading-tight">
            Every recipe you love, organized in one place.
          </h1>
          <p className="text-white/75 mt-3 text-sm md:text-base">
            Save dishes from YouTube and Instagram, search by ingredient, and never lose track of a favorite recipe again.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-espresso/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search "Chocolate Pudding", "Mango", or "Cornflour"...'
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-espresso placeholder:text-espresso/45 focus:outline-none focus:ring-2 focus:ring-terracotta"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-terracotta hover:bg-terracotta-dark font-medium transition"
            >
              Search
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-white/80">
            <span><strong className="text-white">{stats.totalRecipes}</strong> recipes saved</span>
            <span><strong className="text-white">{stats.totalCategories}</strong> categories</span>
            <Link
              to="/recipes/new"
              className="inline-flex items-center gap-1.5 text-terracotta hover:underline font-medium"
            >
              <Plus className="w-4 h-4" /> Quick Add Recipe
            </Link>
          </div>
        </div>
      </section>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          Could not connect to the backend API ({error}). Make sure the server and MongoDB are running.
        </div>
      )}

      {/* Categories */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-2xl font-bold">Food Categories</h2>
          <Link to="/categories" className="text-sm font-medium text-terracotta flex items-center gap-1 hover:underline">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/categories/${cat.slug}`}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-sand shadow-sm"
            >
              {cat.imageUrl && (
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <div className="font-serif font-semibold text-sm leading-tight">{cat.name}</div>
                <div className="text-[11px] text-white/80">{cat.recipeCount ?? 0} recipes</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recently Added */}
      {recentlyAdded.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-terracotta" />
            <h2 className="font-serif text-2xl font-bold">Recently Added</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentlyAdded.map((r) => (
              <RecipeCard key={r._id} recipe={r} onToggle={handleToggle} onDelete={handleDelete} />
            ))}
          </div>
        </section>
      )}

      {/* Favourites */}
      {favourites.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-terracotta fill-terracotta" />
            <h2 className="font-serif text-2xl font-bold">Favourite Recipes</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favourites.map((r) => (
              <RecipeCard key={r._id} recipe={r} onToggle={handleToggle} onDelete={handleDelete} />
            ))}
          </div>
        </section>
      )}

      {/* Popular */}
      {popular.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-terracotta" />
            <h2 className="font-serif text-2xl font-bold">Popular Recipes</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {popular.map((r) => (
              <RecipeCard key={r._id} recipe={r} onToggle={handleToggle} onDelete={handleDelete} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Eye className="w-5 h-5 text-sage" />
            <h2 className="font-serif text-2xl font-bold">Recently Viewed</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentlyViewed.map((r) => (
              <RecipeCard key={r._id} recipe={r} onToggle={handleToggle} onDelete={handleDelete} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
