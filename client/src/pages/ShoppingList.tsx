import { useEffect, useState, FormEvent } from 'react';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { api } from '../api';
import type { ShoppingListItem } from '../types';

export function ShoppingList() {
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');

  const load = async () => {
    setItems(await api.getShoppingList());
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.addShoppingItem({ name, quantity: quantity ? Number(quantity) : undefined, unit });
    setName('');
    setQuantity('');
    setUnit('');
    load();
  };

  const toggle = async (item: ShoppingListItem) => {
    await api.updateShoppingItem(item._id, { isPurchased: !item.isPurchased });
    load();
  };

  const remove = async (id: string) => {
    await api.deleteShoppingItem(id);
    load();
  };

  const clearCompleted = async () => {
    await api.clearCompletedShopping();
    load();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">Shopping List</h1>
          <p className="text-sm text-espresso/65 mt-1">
            Add items manually or click "Add to Shopping List" on any recipe page.
          </p>
        </div>
        {items.some((i) => i.isPurchased) && (
          <button onClick={clearCompleted} className="text-xs font-medium text-red-600 hover:underline">
            Clear Purchased
          </button>
        )}
      </div>

      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-sand p-4 flex flex-wrap gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Item name (e.g., Milk)" className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-sand text-sm" />
        <input type="number" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Qty" className="w-20 px-3 py-2 rounded-xl border border-sand text-sm" />
        <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit" className="w-24 px-3 py-2 rounded-xl border border-sand text-sm" />
        <button type="submit" className="inline-flex items-center gap-1.5 bg-terracotta text-white px-4 py-2 rounded-xl text-sm font-medium">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-sand divide-y divide-sand">
        {items.length === 0 ? (
          <div className="p-10 text-center text-sm text-espresso/60">Your shopping list is empty.</div>
        ) : (
          items.map((item) => (
            <div key={item._id} className="p-4 flex items-center justify-between gap-3">
              <button onClick={() => toggle(item)} className="flex items-center gap-3 flex-1 text-left">
                {item.isPurchased ? (
                  <CheckCircle2 className="w-5 h-5 text-sage shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-espresso/30 shrink-0" />
                )}
                <div className={item.isPurchased ? 'line-through text-espresso/45' : ''}>
                  <span className="font-medium text-sm">{item.name}</span>
                  {(item.quantity || item.unit) && (
                    <span className="text-xs text-espresso/60 ml-2">{item.quantity ?? ''} {item.unit}</span>
                  )}
                  {item.sourceRecipes?.length > 0 && (
                    <div className="text-[11px] text-espresso/50">
                      For: {item.sourceRecipes.map((r) => r.title).join(', ')}
                    </div>
                  )}
                </div>
              </button>
              <button onClick={() => remove(item._id)} className="text-espresso/35 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
