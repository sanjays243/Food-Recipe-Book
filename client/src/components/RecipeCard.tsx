import { Link } from 'react-router-dom';
import { Clock, Heart, Bookmark, Trash2 } from 'lucide-react';
import type { Recipe } from '../types';

interface Props {
  recipe: Recipe;
  onToggle?: (id: string, field: 'isFavourite' | 'isBookmarked') => void;
  onDelete?: (id: string, title: string) => void;
}

export function RecipeCard({ recipe, onToggle, onDelete }: Props) {
  const categoryName = typeof recipe.category === 'object' ? recipe.category.name : '';
  const fallbackImg = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&q=80';

  return (
    <div className="group bg-white rounded-2xl border border-sand overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
      <Link to={`/recipes/${recipe._id}`} className="relative aspect-[4/3] overflow-hidden bg-sand block">
        <img
          src={recipe.imageUrl || fallbackImg}
          alt={recipe.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {categoryName && (
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-espresso text-xs font-medium px-2.5 py-1 rounded-full">
            {categoryName}
          </span>
        )}
      </Link>
      <div className="p-4 flex flex-col flex-1">
        <Link to={`/recipes/${recipe._id}`} className="font-serif text-lg font-semibold text-espresso hover:text-terracotta line-clamp-1">
          {recipe.title}
        </Link>
        <p className="text-sm text-espresso/65 line-clamp-2 mt-1 flex-1">
          {recipe.description || 'Homemade recipe saved in your cookbook.'}
        </p>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-sand text-xs text-espresso/70">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-terracotta" />
              {recipe.totalTimeMinutes || recipe.prepTimeMinutes + recipe.cookTimeMinutes} min
            </span>
            <span className="px-2 py-0.5 rounded-full bg-sage/10 text-sage font-medium">
              {recipe.difficulty}
            </span>
          </div>
          {(onToggle || onDelete) && (
            <div className="flex items-center gap-1.5">
              {onToggle && (
                <>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      onToggle(recipe._id, 'isFavourite');
                    }}
                    aria-label="Toggle favourite"
                    className="p-1 rounded-full hover:bg-sand transition"
                  >
                    <Heart
                      className={`w-4 h-4 ${recipe.isFavourite ? 'fill-terracotta text-terracotta' : 'text-espresso/40'}`}
                    />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      onToggle(recipe._id, 'isBookmarked');
                    }}
                    aria-label="Toggle bookmark"
                    className="p-1 rounded-full hover:bg-sand transition"
                  >
                    <Bookmark
                      className={`w-4 h-4 ${recipe.isBookmarked ? 'fill-sage text-sage' : 'text-espresso/40'}`}
                    />
                  </button>
                </>
              )}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    onDelete(recipe._id, recipe.title);
                  }}
                  aria-label={`Delete ${recipe.title}`}
                  title="Delete food"
                  className="p-1 rounded-full text-espresso/40 hover:text-red-600 hover:bg-red-50 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
