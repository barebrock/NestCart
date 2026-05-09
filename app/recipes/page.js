// app/recipes/page.js — Recipe library
'use client';
import { useState, useEffect } from 'react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'];

export default function RecipesPage() {
  const [recipes, setRecipes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', meal_type: 'dinner', category: '', description: '' });
  const [recipeIngredients, setRecipeIngredients] = useState([]); // [{ingredient_id, quantity}]
  const [newIngr, setNewIngr] = useState({ ingredient_id: '', quantity: 1 });

  const loadData = async () => {
    const [res1, res2] = await Promise.all([
      fetch('/api/recipes'),
      fetch('/api/ingredients'),
    ]);
    setRecipes(await res1.json());
    setIngredients(await res2.json());
  };

  useEffect(() => { loadData(); }, []);

  const loadRecipe = async (id) => {
    const res = await fetch(`/api/recipes?id=${id}`);
    const data = await res.json();
    setSelectedRecipe(data);
    setRecipeIngredients(data.ingredients || []);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const { id } = await res.json();
    // Add ingredients
    for (const ri of recipeIngredients) {
      await fetch('/api/ingredients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_to_recipe',
          recipe_id: id,
          ingredient_id: ri.ingredient_id,
          quantity: ri.quantity,
        }),
      });
    }
    setForm({ name: '', meal_type: 'dinner', category: '', description: '' });
    setRecipeIngredients([]);
    setShowForm(false);
    loadData();
  };

  const addIngredient = () => {
    if (!newIngr.ingredient_id) return;
    setRecipeIngredients([...recipeIngredients, { ...newIngr, quantity: parseFloat(newIngr.quantity) }]);
    setNewIngr({ ingredient_id: '', quantity: 1 });
  };

  const removeIngredient = (idx) => {
    setRecipeIngredients(recipeIngredients.filter((_, i) => i !== idx));
  };

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Recipes</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-nest-600 text-white px-4 py-2 rounded-lg text-sm font-medium tap-target"
        >
          {showForm ? 'Cancel' : '+ Add Recipe'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl border border-gray-200 p-4 mb-4 space-y-3">
          <input
            type="text"
            value={form.name}
            onChange={e => setForm({...form, name: e.target.value})}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 tap-target text-lg font-medium"
            placeholder="Recipe name"
            required
          />
          <div className="flex gap-2">
            <select
              value={form.meal_type}
              onChange={e => setForm({...form, meal_type: e.target.value})}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 tap-target"
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
            </select>
            <input
              type="text"
              value={form.category}
              onChange={e => setForm({...form, category: e.target.value})}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 tap-target"
              placeholder="Category (optional)"
            />
          </div>
          <textarea
            value={form.description}
            onChange={e => setForm({...form, description: e.target.value})}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 tap-target"
            placeholder="Description / instructions (optional)"
            rows="2"
          />

          {/* Add ingredients */}
          <div className="border-t border-gray-200 pt-3">
            <p className="text-sm font-medium text-gray-700 mb-2">Ingredients (per serving)</p>
            <div className="flex gap-2 mb-2">
              <select
                value={newIngr.ingredient_id}
                onChange={e => setNewIngr({...newIngr, ingredient_id: e.target.value})}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 tap-target"
              >
                <option value="">Select ingredient...</option>
                {ingredients.map(i => (
                  <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
                ))}
              </select>
              <input
                type="number"
                value={newIngr.quantity}
                onChange={e => setNewIngr({...newIngr, quantity: e.target.value})}
                className="w-20 border border-gray-300 rounded-lg px-3 py-2 tap-target text-center"
                placeholder="Qty"
                step="0.1"
                min="0"
              />
              <button type="button" onClick={addIngredient} className="bg-gray-200 px-3 py-2 rounded-lg tap-target">
                +
              </button>
            </div>
            {recipeIngredients.map((ri, idx) => {
              const ingr = ingredients.find(i => i.id === ri.ingredient_id);
              return (
                <div key={idx} className="flex items-center justify-between py-1 text-sm">
                  <span>{ingr?.name} — {ri.quantity} {ingr?.unit}</span>
                  <button type="button" onClick={() => removeIngredient(idx)} className="text-red-500 tap-target px-2">✕</button>
                </div>
              );
            })}
          </div>

          <button type="submit" className="w-full bg-nest-600 text-white py-3 rounded-lg font-medium tap-target">
            Save Recipe
          </button>
        </form>
      )}

      {/* Recipe list */}
      <div className="space-y-2">
        {recipes.map(recipe => (
          <button
            key={recipe.id}
            onClick={() => loadRecipe(recipe.id)}
            className="w-full text-left bg-white rounded-xl border border-gray-200 p-3 shadow-sm active:bg-gray-50 tap-target"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">{recipe.name}</h3>
                <p className="text-xs text-gray-500 capitalize">{recipe.meal_type} · {recipe.ingredient_count} ingredients</p>
              </div>
              <span className="text-gray-400">›</span>
            </div>
          </button>
        ))}
      </div>

      {/* Recipe detail modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={() => setSelectedRecipe(null)}>
          <div className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl p-4 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold">{selectedRecipe.name}</h2>
              <button onClick={() => setSelectedRecipe(null)} className="text-gray-400 text-2xl tap-target">✕</button>
            </div>
            {selectedRecipe.description && (
              <p className="text-sm text-gray-600 mb-3">{selectedRecipe.description}</p>
            )}
            <div className="flex gap-2 mb-3">
              <span className="text-xs bg-gray-100 px-2 py-1 rounded-full capitalize">{selectedRecipe.meal_type}</span>
              {selectedRecipe.category && <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">{selectedRecipe.category}</span>}
            </div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Ingredients (per serving)</h3>
            <div className="space-y-1">
              {selectedRecipe.ingredients?.map(ri => (
                <div key={ri.id} className="flex justify-between py-1 text-sm border-b border-gray-100">
                  <span>{ri.name}</span>
                  <span className="text-gray-500">{ri.quantity} {ri.unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
