import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { api } from '../api';
import type { Category, Recipe } from '../types';
import { RecipeCard } from '../components/RecipeCard';

export function CategoryDetail() {
  const { slug } = useParams();
  const [category, setCategory] = useState<Category | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const data = await api.getCategoryBySlug(slug);
      setCategory(data.category);
      setRecipes(data.recipes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [slug]);

  const handleToggle = async (id: string, field: 'isFavourite' | 'isBookmarked') => {
    await api.toggleRecipe(id, field);
    load();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}" permanently?`)) return;
    await api.deleteRecipe(id);
    load();
  };

  if (loading) return <div className="text-espresso/60">Loading category...</div>;
  if (!category) return <div className="text-espresso/60">Category not found.</div>;

  return (
    <div className="space-y-6">
      <Link to="/categories" className="inline-flex items-center gap-1.5 text-sm text-espresso/70 hover:text-terracotta">
        <ArrowLeft className="w-4 h-4" /> Back to Categories
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-sand">
        <div>
          <h1 className="font-serif text-3xl font-bold">{category.name}</h1>
          {category.description && <p className="text-sm text-espresso/65 mt-1">{category.description}</p>}
          <p className="text-xs text-sage font-medium mt-2">{recipes.length} recipes in this category</p>
        </div>
        <Link
          to={`/recipes/new?category=${category._id}`}
          className="inline-flex items-center gap-2 bg-terracotta text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-terracotta-dark transition"
        >
          <Plus className="w-4 h-4" /> Add Recipe Here
        </Link>
      </div>

      {recipes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand p-12 text-center">
          <p className="font-serif text-lg font-medium">No recipes in {category.name} yet.</p>
          <Link
            to={`/recipes/new?category=${category._id}`}
            className="inline-flex items-center gap-1.5 mt-4 text-sm text-terracotta font-medium hover:underline"
          >
            <Plus className="w-4 h-4" /> Add your first {category.name.toLowerCase()} recipe
          </Link>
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
