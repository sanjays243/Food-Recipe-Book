import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import { api } from '../api';
import type { Category, Recipe } from '../types';
import { RecipeCard } from '../components/RecipeCard';

export function AllRecipes() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [difficulty, setDifficulty] = useState('');
  const [sort, setSort] = useState('recent');

  const load = async () => {
    const params: Record<string, string> = {};
    if (q.trim()) params.q = q.trim();
    if (category) params.category = category;
    if (difficulty) params.difficulty = difficulty;
    if (sort) params.sort = sort;
    const data = await api.getRecipes(params);
    setRecipes(data);
  };

  useEffect(() => {
    api.getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      load();
      const next: Record<string, string> = {};
      if (q.trim()) next.q = q.trim();
      if (category) next.category = category;
      setSearchParams(next, { replace: true });
    }, 200);
    return () => clearTimeout(timer);
  }, [q, category, difficulty, sort]);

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold">All Recipes</h1>
          <p className="text-sm text-espresso/65 mt-1">
            Search across food names, categories, ingredients, cuisines, and tags.
          </p>
        </div>
        <Link
          to="/recipes/new"
          className="inline-flex items-center gap-2 bg-terracotta text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-terracotta-dark"
        >
          <Plus className="w-4 h-4" /> Add Recipe
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-sand p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-espresso/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, ingredient, cuisine..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-sand focus:outline-none focus:ring-2 focus:ring-terracotta text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-xl border border-sand text-sm bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border border-sand text-sm bg-white"
          >
            <option value="">Any Difficulty</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border border-sand text-sm bg-white"
          >
            <option value="recent">Newest</option>
            <option value="popular">Popular</option>
            <option value="title">A–Z</option>
            <option value="time">Quickest</option>
          </select>
        </div>
      </div>

      {recipes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand p-12 text-center text-espresso/65">
          No matching recipes found. Try a different search or add a new recipe!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((r) => (
            <RecipeCard key={r._id} recipe={r} onToggle={handleToggle} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
