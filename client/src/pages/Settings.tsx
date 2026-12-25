import { Link } from 'react-router-dom';

export function Settings() {
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-serif text-3xl font-bold">Settings</h1>
      <div className="bg-white rounded-2xl border border-sand p-6 space-y-4 text-sm">
        <div>
          <h2 className="font-serif text-xl font-semibold">Application Mode</h2>
          <p className="text-espresso/70 mt-1">
            Running in <strong>Personal Single-User Mode</strong>. All recipes, categories, ingredients, and shopping lists are stored persistently in MongoDB.
          </p>
        </div>
        <div className="pt-4 border-t border-sand">
          <h2 className="font-serif text-xl font-semibold">Quick Links</h2>
          <div className="flex flex-wrap gap-3 mt-3">
            <Link to="/categories" className="px-4 py-2 rounded-xl bg-cream border border-sand hover:border-terracotta">
              Manage Categories
            </Link>
            <Link to="/ingredients" className="px-4 py-2 rounded-xl bg-cream border border-sand hover:border-terracotta">
              Manage Ingredients
            </Link>
          </div>
        </div>
        <div className="pt-4 border-t border-sand text-espresso/60">
          Future Phase 4 options: JWT authentication, multi-user cafe team accounts, Cloudinary direct uploads, and serving-size auto-scaling.
        </div>
      </div>
    </div>
  );
}
