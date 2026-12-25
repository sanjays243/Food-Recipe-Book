import { useEffect, useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import { api } from '../api';
import type { Ingredient, Recipe } from '../types';

export function Ingredients() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<{ ingredient: Ingredient; recipes: Recipe[] } | null>(null);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('grams');
  const [cat, setCat] = useState('General');

  const load = async (query = q) => {
    const data = await api.getIngredients(query);
    setIngredients(data);
  };

  useEffect(() => {
    const t = setTimeout(() => load(q), 200);
    return () => clearTimeout(t);
  }, [q]);

  const handleSelect = async (id: string) => {
    const res = await api.getIngredientRecipes(id);
    setSelected(res);
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.createIngredient({ name, defaultUnit: unit, category: cat });
    setName('');
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold">Ingredient Hub</h1>

      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-sand p-4 flex flex-wrap gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add custom ingredient..." className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-sand text-sm" />
        <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit (grams, ml)" className="w-32 px-3 py-2 rounded-xl border border-sand text-sm" />
        <input value={cat} onChange={(e) => setCat(e.target.value)} placeholder="Group (Dairy)" className="w-36 px-3 py-2 rounded-xl border border-sand text-sm" />
        <button type="submit" className="inline-flex items-center gap-1.5 bg-terracotta text-white px-4 py-2 rounded-xl text-sm font-medium">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-sand p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-espresso/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ingredients (e.g., Cornflour, Milk)..." className="w-full pl-10 pr-4 py-2 rounded-xl border border-sand text-sm" />
          </div>
          <div className="flex flex-wrap gap-2">
            {ingredients.map((ing) => (
              <button
                key={ing._id}
                onClick={() => handleSelect(ing._id)}
                className={`px-3.5 py-2 rounded-xl text-sm border transition ${selected?.ingredient._id === ing._id ? 'bg-terracotta text-white border-terracotta' : 'bg-cream border-sand hover:border-terracotta'}`}
              >
                {ing.name} <span className="text-xs opacity-70">({ing.defaultUnit})</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-sand p-5 space-y-3">
          <h2 className="font-serif text-xl font-bold">Used In Recipes</h2>
          {!selected ? (
            <p className="text-sm text-espresso/60">Click any ingredient to see which recipes use it.</p>
          ) : selected.recipes.length === 0 ? (
            <p className="text-sm text-espresso/60">No recipes currently use <strong>{selected.ingredient.name}</strong>.</p>
          ) : (
            <ul className="space-y-2">
              {selected.recipes.map((r) => (
                <li key={r._id}>
                  <Link to={`/recipes/${r._id}`} className="block p-3 rounded-xl bg-cream hover:bg-sand/70 transition">
                    <div className="font-medium text-sm">{r.title}</div>
                    <div className="text-xs text-espresso/60">{typeof r.category === 'object' ? r.category.name : ''}</div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
