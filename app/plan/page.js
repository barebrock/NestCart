// app/plan/page.js — Meal planner
'use client';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'];

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split('T')[0];
}

function getWeekEnd() {
  const start = new Date(getWeekStart());
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return end.toISOString().split('T')[0];
}

export default function PlanPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const houseId = searchParams.get('house_id');

  const [houses, setHouses] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [activePlan, setActivePlan] = useState(null);
  const [planEntries, setPlanEntries] = useState({}); // { "day-mealType": entry }
  const [showPicker, setShowPicker] = useState(null); // { dayIndex, mealType }

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/houses');
      setHouses(await res.json());
      const res2 = await fetch('/api/recipes');
      setRecipes(await res2.json());
    };
    load();
  }, []);

  useEffect(() => {
    if (!houseId) return;
    const loadPlan = async () => {
      // Get all plans for this house
      const res = await fetch(`/api/mealplans?house_id=${houseId}`);
      const plans = await res.json();
      const active = plans.find(p => p.status === 'active');
      if (active) {
        setActivePlan(active);
        // Get entries
        const res2 = await fetch(`/api/mealplans?id=${active.id}`);
        const plan = await res2.json();
        const entries = {};
        for (const e of plan.entries) {
          entries[`${e.day_of_week}-${e.meal_type}`] = e;
        }
        setPlanEntries(entries);
      } else {
        setActivePlan(null);
        setPlanEntries({});
      }
    };
    loadPlan();
  }, [houseId]);

  const createPlan = async () => {
    const res = await fetch('/api/mealplans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create',
        house_id: parseInt(houseId),
        week_start: getWeekStart(),
        week_end: getWeekEnd(),
        name: `Week of ${getWeekStart()}`,
      }),
    });
    const { id } = await res.json();
    setActivePlan({ id, house_id: parseInt(houseId), week_start: getWeekStart(), week_end: getWeekEnd(), status: 'draft' });
    setPlanEntries({});
  };

  const addEntry = async (recipeId, dayIndex, mealType) => {
    await fetch('/api/mealplans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_entry',
        meal_plan_id: activePlan.id,
        recipe_id: recipeId,
        day_of_week: dayIndex,
        meal_type: mealType,
      }),
    });
    const res = await fetch(`/api/mealplans?id=${activePlan.id}`);
    const plan = await res.json();
    const entries = {};
    for (const e of plan.entries) {
      entries[`${e.day_of_week}-${e.meal_type}`] = e;
    }
    setPlanEntries(entries);
    setShowPicker(null);
  };

  const removeEntry = async (entryId, dayIndex, mealType) => {
    await fetch(`/api/mealplans?entry_id=${entryId}`, { method: 'DELETE' });
    setPlanEntries(prev => {
      const next = { ...prev };
      delete next[`${dayIndex}-${mealType}`];
      return next;
    });
  };

  const activatePlan = async () => {
    await fetch('/api/mealplans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'activate', id: activePlan.id }),
    });
    // Generate shopping list
    await fetch('/api/mealplans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'generate_shopping',
        meal_plan_id: activePlan.id,
        house_id: parseInt(houseId),
      }),
    });
    setActivePlan(prev => ({ ...prev, status: 'active' }));
  };

  if (!houseId) {
    return (
      <div className="py-4">
        <h1 className="text-xl font-bold mb-4">Meal Planner</h1>
        <p className="text-gray-500 mb-4">Select a house to plan meals:</p>
        <div className="space-y-3">
          {houses.map(h => (
            <button
              key={h.id}
              onClick={() => router.push(`/plan?house_id=${h.id}`)}
              className="w-full bg-white rounded-xl border border-gray-200 p-4 text-left shadow-sm tap-target"
            >
              <span className="font-semibold">{h.name}</span>
              <span className="text-sm text-gray-500 ml-2">({h.headcount} girls)</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const house = houses.find(h => h.id === parseInt(houseId));

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <button onClick={() => router.push('/plan')} className="text-sm text-gray-500 mb-1">← Back</button>
          <h1 className="text-xl font-bold">{house?.name} — Meal Plan</h1>
        </div>
        {!activePlan ? (
          <button onClick={createPlan} className="bg-nest-600 text-white px-4 py-2 rounded-lg text-sm font-medium tap-target">
            Create Plan
          </button>
        ) : activePlan.status === 'draft' ? (
          <button onClick={activatePlan} className="bg-cart-600 text-white px-4 py-2 rounded-lg text-sm font-medium tap-target">
            Activate & Generate List
          </button>
        ) : (
          <span className="text-xs bg-cart-100 text-cart-700 px-3 py-1 rounded-full font-medium">Active</span>
        )}
      </div>

      {!activePlan ? (
        <div className="text-center py-12 text-gray-400">
          <span className="text-4xl">📋</span>
          <p className="mt-2">No meal plan yet. Tap "Create Plan" to start.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {DAYS.map((day, dayIdx) => (
            <div key={day} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                <h3 className="font-semibold text-sm">{day}</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {MEAL_TYPES.map(mealType => {
                  const key = `${dayIdx}-${mealType}`;
                  const entry = planEntries[key];
                  const recipe = entry ? recipes.find(r => r.id === entry.recipe_id) : null;

                  return (
                    <div key={mealType} className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-gray-500 uppercase w-20">{mealType}</span>
                        {recipe ? (
                          <span className="font-medium text-sm">{recipe.name}</span>
                        ) : (
                          <span className="text-gray-400 text-sm italic">Not planned</span>
                        )}
                      </div>
                      <div className="flex gap-1">
                        {entry && activePlan.status === 'draft' && (
                          <button
                            onClick={() => removeEntry(entry.id, dayIdx, mealType)}
                            className="text-red-400 text-sm tap-target px-2"
                          >✕</button>
                        )}
                        <button
                          onClick={() => setShowPicker(showPicker?.key === key ? null : { key, dayIdx, mealType })}
                          className="text-nest-600 text-sm tap-target px-2 font-medium"
                        >
                          {recipe ? 'Change' : 'Add'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recipe picker modal */}
      {showPicker && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={() => setShowPicker(null)}>
          <div className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl p-4 max-h-[70vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-1 capitalize">
              {showPicker.mealType} — {DAYS[showPicker.dayIdx]}
            </h3>
            <p className="text-sm text-gray-500 mb-3">Select a recipe:</p>
            <div className="space-y-2">
              {recipes
                .filter(r => r.meal_type === showPicker.mealType || r.meal_type === 'dinner')
                .map(recipe => (
                  <button
                    key={recipe.id}
                    onClick={() => addEntry(recipe.id, showPicker.dayIdx, showPicker.mealType)}
                    className="w-full text-left bg-gray-50 rounded-lg p-3 active:bg-gray-100 tap-target"
                  >
                    <span className="font-medium">{recipe.name}</span>
                    <span className="text-xs text-gray-500 ml-2">{recipe.ingredient_count} ingredients</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
