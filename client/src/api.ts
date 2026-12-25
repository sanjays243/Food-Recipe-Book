import type { Category, Collection, Ingredient, Recipe, ShoppingListItem } from './types';

const BASE = `${import.meta.env.VITE_API_URL || 'https://food-recipe-book-lijj.onrender.com'}/api/v1`;

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

export const api = {
  getHome: () =>
    req<{
      recentlyAdded: Recipe[];
      favourites: Recipe[];
      popular: Recipe[];
      recentlyViewed: Recipe[];
      stats: { totalRecipes: number; totalCategories: number };
    }>('/recipes/home'),

  getCategories: () => req<Category[]>('/categories'),
  getCategoryBySlug: (slug: string) =>
    req<{ category: Category; subcategories: Category[]; recipes: Recipe[] }>(`/categories/${slug}`),
  createCategory: (data: Partial<Category>) =>
    req<Category>('/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id: string, data: Partial<Category>) =>
    req<Category>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id: string) =>
    req<{ message: string }>(`/categories/${id}`, { method: 'DELETE' }),

  getRecipes: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return req<Recipe[]>(`/recipes${qs}`);
  },
  getRecipe: (id: string) => req<Recipe>(`/recipes/${id}`),
  createRecipe: (data: Partial<Recipe>) =>
    req<Recipe>('/recipes', { method: 'POST', body: JSON.stringify(data) }),
  updateRecipe: (id: string, data: Partial<Recipe>) =>
    req<Recipe>(`/recipes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRecipe: (id: string) =>
    req<{ message: string }>(`/recipes/${id}`, { method: 'DELETE' }),
  toggleRecipe: (id: string, field: 'isFavourite' | 'isBookmarked') =>
    req<{ _id: string; isFavourite: boolean; isBookmarked: boolean }>(`/recipes/${id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ field }),
    }),
  duplicateRecipe: (id: string) =>
    req<Recipe>(`/recipes/${id}/duplicate`, { method: 'POST' }),

  getIngredients: (q?: string) =>
    req<Ingredient[]>(`/ingredients${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  getIngredientRecipes: (id: string) =>
    req<{ ingredient: Ingredient; recipes: Recipe[] }>(`/ingredients/${id}/recipes`),
  createIngredient: (data: Partial<Ingredient>) =>
    req<Ingredient>('/ingredients', { method: 'POST', body: JSON.stringify(data) }),

  getShoppingList: () => req<ShoppingListItem[]>('/shopping-list'),
  addShoppingItem: (data: { name: string; quantity?: number; unit?: string }) =>
    req<ShoppingListItem>('/shopping-list', { method: 'POST', body: JSON.stringify(data) }),
  addRecipesToShoppingList: (recipeIds: string[]) =>
    req<ShoppingListItem[]>('/shopping-list/from-recipes', {
      method: 'POST',
      body: JSON.stringify({ recipeIds }),
    }),
  updateShoppingItem: (id: string, data: Partial<ShoppingListItem>) =>
    req<ShoppingListItem>(`/shopping-list/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteShoppingItem: (id: string) =>
    req<{ message: string }>(`/shopping-list/${id}`, { method: 'DELETE' }),
  clearCompletedShopping: () =>
    req<{ message: string }>('/shopping-list?completed=true', { method: 'DELETE' }),

  getCollections: () => req<Collection[]>('/collections'),
  createCollection: (data: { name: string; description?: string; recipes?: string[] }) =>
    req<Collection>('/collections', { method: 'POST', body: JSON.stringify(data) }),
  deleteCollection: (id: string) =>
    req<{ message: string }>(`/collections/${id}`, { method: 'DELETE' }),
};
