import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Users,
  ChefHat,
  Heart,
  Bookmark,
  Copy,
  Edit,
  Trash2,
  ExternalLink,
  ShoppingCart,
  Thermometer,
  Lightbulb,
  Video,
  CheckCircle2,
  Circle,
  Minus,
  Plus,
} from 'lucide-react';
import { api } from '../api';
import type { Recipe } from '../types';

export function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [addedMsg, setAddedMsg] = useState('');
  const [servings, setServings] = useState(2);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setCheckedIngredients({});
    setCheckedSteps({});
    api
      .getRecipe(id)
      .then((data) => {
        setRecipe(data);
        setServings(data.servings || 2);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-espresso/60 py-12 text-center">Loading recipe...</div>;
  if (!recipe) return <div className="text-espresso/60 py-12 text-center">Recipe not found.</div>;

  const cat = typeof recipe.category === 'object' ? recipe.category : null;
  const baseServings = recipe.servings || 1;
  const scale = servings / baseServings;

  const formatQty = (qty?: number) => {
    if (qty === undefined || qty === null) return '';
    const scaled = qty * scale;
    return Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1).replace(/\.0$/, '');
  };

  const handleToggle = async (field: 'isFavourite' | 'isBookmarked') => {
    const updated = await api.toggleRecipe(recipe._id, field);
    setRecipe({ ...recipe, ...updated });
  };

  const handleDuplicate = async () => {
    const clone = await api.duplicateRecipe(recipe._id);
    navigate(`/recipes/${clone._id}/edit`);
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${recipe.title}" permanently?`)) return;
    await api.deleteRecipe(recipe._id);
    navigate('/recipes');
  };

  const handleAddToShopping = async () => {
    await api.addRecipesToShoppingList([recipe._id]);
    setAddedMsg('Added ingredients to your Shopping List!');
    setTimeout(() => setAddedMsg(''), 3000);
  };

  return (
    <div className="space-y-6 md:space-y-8 max-w-5xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Link to={cat ? `/categories/${cat.slug}` : '/recipes'} className="inline-flex items-center gap-1.5 text-sm text-espresso/70 hover:text-terracotta">
          <ArrowLeft className="w-4 h-4" /> Back to {cat ? cat.name : 'All Recipes'}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleToggle('isFavourite')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm ${recipe.isFavourite ? 'bg-terracotta/10 border-terracotta text-terracotta' : 'bg-white border-sand'}`}
          >
            <Heart className={`w-4 h-4 ${recipe.isFavourite ? 'fill-terracotta' : ''}`} />
            {recipe.isFavourite ? 'Favourited' : 'Favourite'}
          </button>
          <button
            onClick={() => handleToggle('isBookmarked')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm ${recipe.isBookmarked ? 'bg-sage/10 border-sage text-sage' : 'bg-white border-sand'}`}
          >
            <Bookmark className={`w-4 h-4 ${recipe.isBookmarked ? 'fill-sage' : ''}`} />
            {recipe.isBookmarked ? 'Saved' : 'Save'}
          </button>
          <button onClick={handleDuplicate} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand bg-white text-xs sm:text-sm hover:bg-sand/50">
            <Copy className="w-4 h-4" /> Duplicate
          </button>
          <Link to={`/recipes/${recipe._id}/edit`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand bg-white text-xs sm:text-sm hover:bg-sand/50">
            <Edit className="w-4 h-4" /> Edit
          </Link>
          <button onClick={handleDelete} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-600 text-xs sm:text-sm">
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      </div>

      {/* Hero */}
      <div className="bg-white rounded-3xl border border-sand overflow-hidden shadow-sm">
        {recipe.imageUrl && (
          <div className="aspect-[16/9] sm:aspect-[16/7] bg-sand overflow-hidden">
            <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {cat && (
              <Link to={`/categories/${cat.slug}`} className="px-3 py-1 rounded-full bg-terracotta/10 text-terracotta text-xs font-semibold">
                {cat.name}
              </Link>
            )}
            <span className="px-3 py-1 rounded-full bg-sage/10 text-sage text-xs font-semibold">{recipe.cuisine}</span>
            <span className="px-3 py-1 rounded-full bg-sand text-espresso text-xs font-semibold">{recipe.difficulty}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold">{recipe.title}</h1>
          {recipe.description && <p className="text-espresso/75 mt-2 text-sm sm:text-base">{recipe.description}</p>}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-sand text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-terracotta shrink-0" />
              <div>
                <div className="text-xs text-espresso/55">Prep Time</div>
                <div className="font-semibold">{recipe.prepTimeMinutes} min</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-terracotta shrink-0" />
              <div>
                <div className="text-xs text-espresso/55">Cook Time</div>
                <div className="font-semibold">{recipe.cookTimeMinutes} min</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-sage shrink-0" />
              <div>
                <div className="text-xs text-espresso/55">Total Time</div>
                <div className="font-semibold">{recipe.totalTimeMinutes} min</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-sage shrink-0" />
              <div>
                <div className="text-xs text-espresso/55">Servings</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <button
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    className="w-6 h-6 rounded-full border border-sand flex items-center justify-center hover:bg-sand"
                    aria-label="Decrease servings"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-semibold w-5 text-center">{servings}</span>
                  <button
                    onClick={() => setServings((s) => s + 1)}
                    className="w-6 h-6 rounded-full border border-sand flex items-center justify-center hover:bg-sand"
                    aria-label="Increase servings"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ingredients & Equipment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-sand p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl font-bold">Ingredients</h2>
              {servings !== baseServings && (
                <p className="text-xs text-terracotta font-medium">Scaled for {servings} servings (original: {baseServings})</p>
              )}
            </div>
            <button
              onClick={handleAddToShopping}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-espresso text-white px-3 py-2 rounded-xl hover:bg-terracotta transition"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Add to Shopping List
            </button>
          </div>
          {addedMsg && <div className="text-xs bg-sage/10 text-sage px-3 py-2 rounded-lg">{addedMsg}</div>}
          {(recipe.ingredientGroups || []).map((group, idx) => (
            <div key={idx}>
              <h3 className="font-semibold text-xs text-terracotta uppercase tracking-wider mb-2">
                {group.groupName}
              </h3>
              <ul className="divide-y divide-sand">
                {group.items.map((item, i) => {
                  const key = `${idx}-${i}`;
                  const done = Boolean(checkedIngredients[key]);
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => setCheckedIngredients((prev) => ({ ...prev, [key]: !prev[key] }))}
                        className="w-full py-2.5 flex items-start justify-between gap-4 text-sm text-left hover:bg-cream/60 px-1 rounded-lg transition"
                      >
                        <span className={`flex items-start gap-2.5 ${done ? 'line-through text-espresso/45' : 'font-medium'}`}>
                          {done ? <CheckCircle2 className="w-4 h-4 text-sage mt-0.5 shrink-0" /> : <Circle className="w-4 h-4 text-espresso/30 mt-0.5 shrink-0" />}
                          <span>
                            {item.name}
                            {item.notes && <span className="text-espresso/55 font-normal"> — {item.notes}</span>}
                          </span>
                        </span>
                        <span className="text-espresso/75 whitespace-nowrap font-medium">
                          {formatQty(item.quantity)} {item.unit}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-sand p-5 sm:p-6">
            <h2 className="font-serif text-xl font-bold mb-3">Equipment Required</h2>
            {recipe.equipment?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {recipe.equipment.map((eq, i) => (
                  <span key={i} className="px-3 py-1 rounded-full bg-cream border border-sand text-sm">
                    {eq}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-espresso/55">No equipment listed.</p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-sand p-5 sm:p-6 space-y-2 text-sm">
            <h2 className="font-serif text-xl font-bold mb-2">Storage & Serving</h2>
            {recipe.storageInstructions && <p><strong>Storage:</strong> {recipe.storageInstructions}</p>}
            {recipe.shelfLife && <p><strong>Shelf life:</strong> {recipe.shelfLife}</p>}
            <p><strong>Refrigeration:</strong> {recipe.requiresRefrigeration ? 'Required' : 'Not required'}</p>
            {recipe.servingSuggestions && <p><strong>Serving:</strong> {recipe.servingSuggestions}</p>}
          </div>
        </div>
      </div>

      {/* Preparation Steps */}
      <div className="bg-white rounded-2xl border border-sand p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold">Preparation Method</h2>
          <span className="text-xs text-espresso/55">Tap a step to mark it done</span>
        </div>
        <ol className="space-y-3">
          {(recipe.steps || []).map((step, i) => {
            const done = Boolean(checkedSteps[i]);
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setCheckedSteps((prev) => ({ ...prev, [i]: !prev[i] }))}
                  className={`w-full text-left flex gap-3.5 p-3 rounded-xl border transition ${done ? 'bg-sage/5 border-sage/30 opacity-70' : 'bg-cream/50 border-sand hover:border-terracotta/50'}`}
                >
                  <div className={`w-8 h-8 rounded-full font-semibold text-sm flex items-center justify-center shrink-0 ${done ? 'bg-sage text-white' : 'bg-terracotta text-white'}`}>
                    {done ? '✓' : step.stepNumber || i + 1}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <p className={`leading-relaxed text-sm sm:text-base ${done ? 'line-through text-espresso/60' : 'text-espresso'}`}>
                      {step.instruction}
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs text-espresso/65">
                      {step.temperature && (
                        <span className="inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-sand">
                          <Thermometer className="w-3.5 h-3.5 text-terracotta" /> {step.temperature}
                        </span>
                      )}
                      {step.durationMinutes ? (
                        <span className="inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-sand">
                          <Clock className="w-3.5 h-3.5 text-terracotta" /> {step.durationMinutes} min
                        </span>
                      ) : null}
                    </div>
                    {step.tip && (
                      <p className="text-xs bg-sage/10 text-sage px-3 py-2 rounded-lg flex items-start gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span><strong>Tip:</strong> {step.tip}</span>
                      </p>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Video References */}
      <div className="bg-white rounded-2xl border border-sand p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Video className="w-5 h-5 text-terracotta" />
          <h2 className="font-serif text-2xl font-bold">Video References</h2>
        </div>
        {recipe.videoReferences?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recipe.videoReferences.map((vid, i) => (
              <div key={i} className="border border-sand rounded-xl p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-terracotta">{vid.platform} • {vid.sourceName || 'Creator'}</div>
                  <div className="font-medium mt-1">{vid.title}</div>
                </div>
                <a
                  href={vid.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-espresso text-white px-4 py-2 rounded-xl text-sm hover:bg-terracotta transition"
                >
                  Watch Original Video <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-espresso/60">
            No video links added yet. Click <strong>Edit</strong> to save your favorite YouTube or Instagram tutorial URL with creator attribution.
          </p>
        )}
      </div>

      {/* Variations & Personal Notes */}
      {(recipe.variations || recipe.personalNotes) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recipe.variations && (
            <div className="bg-white rounded-2xl border border-sand p-5 sm:p-6">
              <h3 className="font-serif text-lg font-bold mb-2">Variations</h3>
              <p className="text-sm text-espresso/75 whitespace-pre-line">{recipe.variations}</p>
            </div>
          )}
          {recipe.personalNotes && (
            <div className="bg-white rounded-2xl border border-sand p-5 sm:p-6">
              <h3 className="font-serif text-lg font-bold mb-2">Personal Notes</h3>
              <p className="text-sm text-espresso/75 whitespace-pre-line">{recipe.personalNotes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
