import { useState } from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import {
  Home,
  LayoutGrid,
  BookOpen,
  Heart,
  Carrot,
  ShoppingCart,
  FolderHeart,
  Settings,
  Plus,
  ChefHat,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/categories', label: 'Categories', icon: LayoutGrid },
  { to: '/recipes', label: 'All Recipes', icon: BookOpen },
  { to: '/favourites', label: 'Favourites', icon: Heart },
  { to: '/ingredients', label: 'Ingredients', icon: Carrot },
  { to: '/shopping-list', label: 'Shopping List', icon: ShoppingCart },
  { to: '/collections', label: 'My Collections', icon: FolderHeart },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-cream text-espresso">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-white border-r border-sand sticky top-0 h-screen shrink-0">
        <div className="p-6 border-b border-sand flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-terracotta text-white flex items-center justify-center shadow-sm">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <div className="font-serif font-bold text-lg leading-tight">My Recipe Book</div>
            <div className="text-xs text-espresso/60">Personal Cookbook</div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-terracotta text-white shadow-sm'
                    : 'text-espresso/80 hover:bg-sand/70'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-sand">
          <Link
            to="/recipes/new"
            className="w-full flex items-center justify-center gap-2 bg-espresso text-white py-2.5 px-4 rounded-xl text-sm font-medium hover:bg-terracotta shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add New Recipe
          </Link>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <div className="relative z-50 w-72 max-w-[80vw] bg-white h-full flex flex-col shadow-xl">
            <div className="p-5 border-b border-sand flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-terracotta text-white flex items-center justify-center">
                  <ChefHat className="w-5 h-5" />
                </div>
                <span className="font-serif font-bold text-base">My Recipe Book</span>
              </div>
              <button onClick={() => setMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-sand">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      isActive ? 'bg-terracotta text-white' : 'text-espresso/80 hover:bg-sand/70'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="p-4 border-t border-sand">
              <Link
                to="/recipes/new"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-espresso text-white py-2.5 rounded-xl text-sm font-medium"
              >
                <Plus className="w-4 h-4" /> Add New Recipe
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-sand px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setMenuOpen(true)} aria-label="Open menu" className="p-1.5 -ml-1.5 rounded-lg hover:bg-sand">
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-terracotta text-white flex items-center justify-center">
                <ChefHat className="w-5 h-5" />
              </div>
              <span className="font-serif font-bold text-sm">My Recipe Book</span>
            </Link>
          </div>
          <Link
            to="/recipes/new"
            className="flex items-center gap-1 bg-terracotta text-white px-3 py-1.5 rounded-lg text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto pb-24 md:pb-10">
          <Outlet />
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur border-t border-sand flex justify-around py-2">
          {NAV_ITEMS.slice(0, 5).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 text-[10px] font-medium px-2 py-0.5 ${
                  isActive ? 'text-terracotta' : 'text-espresso/60'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              {item.label.split(' ')[0]}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
