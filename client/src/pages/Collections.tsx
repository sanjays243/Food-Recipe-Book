import { useEffect, useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, FolderHeart } from 'lucide-react';
import { api } from '../api';
import type { Collection } from '../types';

export function Collections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = async () => setCollections(await api.getCollections());
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.createCollection({ name, description });
    setName('');
    setDescription('');
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this collection? Recipes will remain in your cookbook.')) return;
    await api.deleteCollection(id);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold">My Collections</h1>

      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-sand p-4 flex flex-wrap gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Collection name (e.g., Weekend Cafe Menu)" className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-sand text-sm" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description (optional)" className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-sand text-sm" />
        <button type="submit" className="inline-flex items-center gap-1.5 bg-terracotta text-white px-4 py-2 rounded-xl text-sm font-medium">
          <Plus className="w-4 h-4" /> Create
        </button>
      </form>

      {collections.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand p-12 text-center text-espresso/60">
          No collections yet. Create one to group recipes for parties, cafe menus, or meal prep.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {collections.map((c) => (
            <div key={c._id} className="bg-white rounded-2xl border border-sand p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FolderHeart className="w-5 h-5 text-terracotta" />
                  <h2 className="font-serif text-xl font-bold">{c.name}</h2>
                </div>
                <button onClick={() => handleDelete(c._id)} className="text-espresso/35 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {c.description && <p className="text-sm text-espresso/65">{c.description}</p>}
              <div className="text-xs text-sage font-medium">{c.recipes?.length || 0} recipes</div>
              {c.recipes?.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {c.recipes.map((r) => (
                    <Link key={r._id} to={`/recipes/${r._id}`} className="text-xs px-3 py-1.5 rounded-lg bg-cream hover:bg-sand">
                      {r.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
