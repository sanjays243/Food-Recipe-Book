import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Categories } from './pages/Categories';
import { CategoryDetail } from './pages/CategoryDetail';
import { AllRecipes } from './pages/AllRecipes';
import { RecipeDetails } from './pages/RecipeDetails';
import { RecipeForm } from './pages/RecipeForm';
import { Favourites } from './pages/Favourites';
import { Ingredients } from './pages/Ingredients';
import { ShoppingList } from './pages/ShoppingList';
import { Collections } from './pages/Collections';
import { Settings } from './pages/Settings';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/categories/:slug" element={<CategoryDetail />} />
          <Route path="/recipes" element={<AllRecipes />} />
          <Route path="/recipes/new" element={<RecipeForm />} />
          <Route path="/recipes/:id" element={<RecipeDetails />} />
          <Route path="/recipes/:id/edit" element={<RecipeForm />} />
          <Route path="/favourites" element={<Favourites />} />
          <Route path="/ingredients" element={<Ingredients />} />
          <Route path="/shopping-list" element={<ShoppingList />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
export default App;
