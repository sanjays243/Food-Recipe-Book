import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Recipe } from '../types';
import { RecipeCard } from '../components/RecipeCard';

export function Favourites() {
  const [tab, setTab] = useState<'favourites' | 'bookmarked'>('favourites');
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  const load = async () => {
    const data = await api.getRecipes(tab === 'favourites' ? { favourite: 'true' } : { bookmarked: 'true' });
    setRecipes(data);
  };

  useEffect(() => {
    load();
  }, [tab]);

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
      <h1 className="font-serif text-3xl font-bold">Favourites & Saved</h1>
      <div className="flex gap-2">
        <button
          onClick={() => setTab('favourites')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${tab === 'favourites' ? 'bg-terracotta text-white' : 'bg-white border border-sand'}`}
        >
          Favourite Recipes
        </button>
        <button
          onClick={() => setTab('bookmarked')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${tab === 'bookmarked' ? 'bg-sage text-white' : 'bg-white border border-sand'}`}
        >
          Bookmarked for Later
        </button>
      </div>
      {recipes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand p-12 text-center text-espresso/60">
          No {tab === 'favourites' ? 'favourite' : 'bookmarked'} recipes yet.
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
