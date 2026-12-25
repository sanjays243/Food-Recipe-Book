import { useEffect, useState, FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { Category, IngredientItem, Step, VideoReference } from '../types';

export function RecipeForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(10);
  const [cookTimeMinutes, setCookTimeMinutes] = useState(15);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [servings, setServings] = useState(2);
  const [cuisine, setCuisine] = useState('Homemade');
  const [tagsText, setTagsText] = useState('');
  const [equipmentText, setEquipmentText] = useState('');
  const [storageInstructions, setStorageInstructions] = useState('');
  const [shelfLife, setShelfLife] = useState('');
  const [requiresRefrigeration, setRequiresRefrigeration] = useState(false);
  const [servingSuggestions, setServingSuggestions] = useState('');
  const [variations, setVariations] = useState('');
  const [personalNotes, setPersonalNotes] = useState('');

  const [items, setItems] = useState<IngredientItem[]>([{ name: '', quantity: undefined, unit: 'grams', notes: '' }]);
  const [steps, setSteps] = useState<Step[]>([{ stepNumber: 1, instruction: '', temperature: '', durationMinutes: undefined, tip: '' }]);
  const [videos, setVideos] = useState<VideoReference[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCategories().then((cats) => {
      setCategories(cats);
      if (!category && !isEdit && cats.length > 0) setCategory(cats[0]._id);
    });
    if (isEdit && id) {
      api.getRecipe(id).then((r) => {
        setTitle(r.title);
        setDescription(r.description);
        setImageUrl(r.imageUrl);
        setCategory(typeof r.category === 'object' ? r.category._id : r.category);
        setPrepTimeMinutes(r.prepTimeMinutes);
        setCookTimeMinutes(r.cookTimeMinutes);
        setDifficulty(r.difficulty);
        setServings(r.servings);
        setCuisine(r.cuisine);
        setTagsText((r.tags || []).join(', '));
        setEquipmentText((r.equipment || []).join(', '));
        setStorageInstructions(r.storageInstructions || '');
        setShelfLife(r.shelfLife || '');
        setRequiresRefrigeration(Boolean(r.requiresRefrigeration));
        setServingSuggestions(r.servingSuggestions || '');
        setVariations(r.variations || '');
        setPersonalNotes(r.personalNotes || '');
        setItems(r.ingredientGroups?.[0]?.items?.length ? r.ingredientGroups[0].items : [{ name: '', unit: 'grams' }]);
        setSteps(r.steps?.length ? r.steps : [{ stepNumber: 1, instruction: '' }]);
        setVideos(r.videoReferences || []);
      });
    }
  }, [id, isEdit]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        title,
        description,
        imageUrl,
        category,
        prepTimeMinutes: Number(prepTimeMinutes),
        cookTimeMinutes: Number(cookTimeMinutes),
        difficulty,
        servings: Number(servings),
        cuisine,
        tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        equipment: equipmentText.split(',').map((t) => t.trim()).filter(Boolean),
        ingredientGroups: [
          {
            groupName: 'Main Ingredients',
            items: items.filter((it) => it.name.trim()).map((it) => ({
              ...it,
              quantity: it.quantity ? Number(it.quantity) : undefined,
            })),
          },
        ],
        steps: steps
          .filter((s) => s.instruction.trim())
          .map((s, idx) => ({ ...s, stepNumber: idx + 1, durationMinutes: s.durationMinutes ? Number(s.durationMinutes) : undefined })),
        videoReferences: videos.filter((v) => v.url.trim() && v.title.trim()),
        storageInstructions,
        shelfLife,
        requiresRefrigeration,
        servingSuggestions,
        variations,
        personalNotes,
      };
      const saved = isEdit && id ? await api.updateRecipe(id, payload) : await api.createRecipe(payload);
      navigate(`/recipes/${saved._id}`);
    } catch (err) {
      setError(String(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6">
      <h1 className="font-serif text-3xl font-bold">{isEdit ? 'Edit Recipe' : 'Add New Recipe'}</h1>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}

      {/* Basic Info */}
      <div className="bg-white rounded-2xl border border-sand p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold">Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Recipe Name *" className="px-4 py-2.5 rounded-xl border border-sand" />
          <select required value={category} onChange={(e) => setCategory(e.target.value)} className="px-4 py-2.5 rounded-xl border border-sand bg-white">
            <option value="">Select Category *</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description..." rows={2} className="w-full px-4 py-2.5 rounded-xl border border-sand" />
        <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Food Image URL (optional)" className="w-full px-4 py-2.5 rounded-xl border border-sand" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <label className="text-xs text-espresso/70">Prep (min)<input type="number" min={0} value={prepTimeMinutes} onChange={(e) => setPrepTimeMinutes(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-sand text-sm" /></label>
          <label className="text-xs text-espresso/70">Cook (min)<input type="number" min={0} value={cookTimeMinutes} onChange={(e) => setCookTimeMinutes(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-sand text-sm" /></label>
          <label className="text-xs text-espresso/70">Servings<input type="number" min={1} value={servings} onChange={(e) => setServings(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-sand text-sm" /></label>
          <label className="text-xs text-espresso/70">Difficulty
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')} className="w-full mt-1 px-3 py-2 rounded-xl border border-sand text-sm bg-white">
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </label>
          <label className="text-xs text-espresso/70">Cuisine<input value={cuisine} onChange={(e) => setCuisine(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-sand text-sm" /></label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="Tags (comma separated: chocolate, quick, no-bake)" className="px-4 py-2.5 rounded-xl border border-sand text-sm" />
          <input value={equipmentText} onChange={(e) => setEquipmentText(e.target.value)} placeholder="Equipment (comma separated: Pan, Whisk, Oven)" className="px-4 py-2.5 rounded-xl border border-sand text-sm" />
        </div>
      </div>

      {/* Ingredients */}
      <div className="bg-white rounded-2xl border border-sand p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Ingredients</h2>
          <button type="button" onClick={() => setItems([...items, { name: '', unit: 'grams' }])} className="inline-flex items-center gap-1 text-sm text-terracotta font-medium">
            <Plus className="w-4 h-4" /> Add Ingredient
          </button>
        </div>
        {items.map((item, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <input value={item.name} onChange={(e) => { const n = [...items]; n[i].name = e.target.value; setItems(n); }} placeholder="Ingredient name" className="col-span-4 px-3 py-2 rounded-xl border border-sand text-sm" />
            <input type="number" step="any" value={item.quantity ?? ''} onChange={(e) => { const n = [...items]; n[i].quantity = e.target.value ? Number(e.target.value) : undefined; setItems(n); }} placeholder="Qty" className="col-span-2 px-3 py-2 rounded-xl border border-sand text-sm" />
            <input value={item.unit || ''} onChange={(e) => { const n = [...items]; n[i].unit = e.target.value; setItems(n); }} placeholder="Unit" className="col-span-2 px-3 py-2 rounded-xl border border-sand text-sm" />
            <input value={item.notes || ''} onChange={(e) => { const n = [...items]; n[i].notes = e.target.value; setItems(n); }} placeholder="Notes" className="col-span-3 px-3 py-2 rounded-xl border border-sand text-sm" />
            <button type="button" onClick={() => setItems(items.filter((_, idx) => idx !== i))} className="col-span-1 text-espresso/40 hover:text-red-600 flex justify-center"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>

      {/* Steps */}
      <div className="bg-white rounded-2xl border border-sand p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Preparation Steps</h2>
          <button type="button" onClick={() => setSteps([...steps, { stepNumber: steps.length + 1, instruction: '' }])} className="inline-flex items-center gap-1 text-sm text-terracotta font-medium">
            <Plus className="w-4 h-4" /> Add Step
          </button>
        </div>
        {steps.map((step, i) => (
          <div key={i} className="p-3 rounded-xl bg-cream space-y-2">
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 rounded-full bg-terracotta text-white text-xs flex items-center justify-center shrink-0 mt-1">{i + 1}</span>
              <textarea value={step.instruction} onChange={(e) => { const n = [...steps]; n[i].instruction = e.target.value; setSteps(n); }} placeholder="Explain this step clearly..." rows={2} className="flex-1 px-3 py-2 rounded-xl border border-sand bg-white text-sm" />
              <button type="button" onClick={() => setSteps(steps.filter((_, idx) => idx !== i))} className="text-espresso/40 hover:text-red-600 mt-1"><Trash2 className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pl-8">
              <input value={step.temperature || ''} onChange={(e) => { const n = [...steps]; n[i].temperature = e.target.value; setSteps(n); }} placeholder="Temp / Flame (optional)" className="px-3 py-1.5 rounded-lg border border-sand bg-white text-xs" />
              <input type="number" value={step.durationMinutes ?? ''} onChange={(e) => { const n = [...steps]; n[i].durationMinutes = e.target.value ? Number(e.target.value) : undefined; setSteps(n); }} placeholder="Duration (min)" className="px-3 py-1.5 rounded-lg border border-sand bg-white text-xs" />
              <input value={step.tip || ''} onChange={(e) => { const n = [...steps]; n[i].tip = e.target.value; setSteps(n); }} placeholder="Tip / Precaution" className="px-3 py-1.5 rounded-lg border border-sand bg-white text-xs" />
            </div>
          </div>
        ))}
      </div>

      {/* Video References */}
      <div className="bg-white rounded-2xl border border-sand p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Video References</h2>
          <button type="button" onClick={() => setVideos([...videos, { title: '', url: '', sourceName: '', platform: 'YouTube' }])} className="inline-flex items-center gap-1 text-sm text-terracotta font-medium">
            <Plus className="w-4 h-4" /> Add Video Link
          </button>
        </div>
        {videos.map((v, i) => (
          <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
            <input value={v.title} onChange={(e) => { const n = [...videos]; n[i].title = e.target.value; setVideos(n); }} placeholder="Video title" className="sm:col-span-3 px-3 py-2 rounded-xl border border-sand text-sm" />
            <input value={v.url} onChange={(e) => { const n = [...videos]; n[i].url = e.target.value; setVideos(n); }} placeholder="https://youtube.com/..." className="sm:col-span-4 px-3 py-2 rounded-xl border border-sand text-sm" />
            <input value={v.sourceName} onChange={(e) => { const n = [...videos]; n[i].sourceName = e.target.value; setVideos(n); }} placeholder="Creator / Channel" className="sm:col-span-2 px-3 py-2 rounded-xl border border-sand text-sm" />
            <select value={v.platform} onChange={(e) => { const n = [...videos]; n[i].platform = e.target.value as VideoReference['platform']; setVideos(n); }} className="sm:col-span-2 px-3 py-2 rounded-xl border border-sand text-sm bg-white">
              <option value="YouTube">YouTube</option>
              <option value="Instagram">Instagram</option>
              <option value="Other">Other</option>
            </select>
            <button type="button" onClick={() => setVideos(videos.filter((_, idx) => idx !== i))} className="sm:col-span-1 text-espresso/40 hover:text-red-600 flex justify-center"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>

      {/* Additional Info */}
      <div className="bg-white rounded-2xl border border-sand p-6 space-y-3">
        <h2 className="font-serif text-xl font-semibold">Additional Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input value={storageInstructions} onChange={(e) => setStorageInstructions(e.target.value)} placeholder="Storage instructions" className="px-4 py-2 rounded-xl border border-sand text-sm" />
          <input value={shelfLife} onChange={(e) => setShelfLife(e.target.value)} placeholder="Shelf life (e.g., 3 days refrigerated)" className="px-4 py-2 rounded-xl border border-sand text-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={requiresRefrigeration} onChange={(e) => setRequiresRefrigeration(e.target.checked)} />
          Requires refrigeration
        </label>
        <input value={servingSuggestions} onChange={(e) => setServingSuggestions(e.target.value)} placeholder="Serving suggestions" className="w-full px-4 py-2 rounded-xl border border-sand text-sm" />
        <textarea value={variations} onChange={(e) => setVariations(e.target.value)} placeholder="Recipe variations..." rows={2} className="w-full px-4 py-2 rounded-xl border border-sand text-sm" />
        <textarea value={personalNotes} onChange={(e) => setPersonalNotes(e.target.value)} placeholder="Personal notes..." rows={2} className="w-full px-4 py-2 rounded-xl border border-sand text-sm" />
      </div>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => navigate(-1)} className="px-5 py-2.5 rounded-xl border border-sand bg-white text-sm font-medium">Cancel</button>
        <button type="submit" className="px-6 py-2.5 rounded-xl bg-terracotta text-white text-sm font-medium hover:bg-terracotta-dark transition">
          {isEdit ? 'Save Changes' : 'Create Recipe'}
        </button>
      </div>
    </form>
  );
}
