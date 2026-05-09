// app/shopping/page.js — Shopping list (editable)
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ShoppingPage() {
  const router = useRouter();
  const [houses, setHouses] = useState([]);
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [shoppingList, setShoppingList] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [checkedCount, setCheckedCount] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem, setNewItem] = useState({ ingredient_id: '', quantity: 1 });

  useEffect(() => {
    Promise.all([
      fetch('/api/houses').then(r => r.json()),
      fetch('/api/ingredients').then(r => r.json()),
    ]).then(([h, i]) => {
      setHouses(h);
      setIngredients(i);
    });
  }, []);

  const loadShoppingList = async (houseId) => {
    const res = await fetch(`/api/shopping?house_id=${houseId}`);
    const data = await res.json();
    if (data) {
      setShoppingList(data);
      setSelectedHouse(houses.find(h => h.id === houseId));
      setCheckedCount(data.items?.filter(i => i.checked).length || 0);
    } else {
      setShoppingList(null);
      setSelectedHouse(houses.find(h => h.id === houseId));
    }
    setEditMode(false);
  };

  const toggleItem = async (itemId) => {
    await fetch('/api/shopping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', item_id: itemId }),
    });
    loadShoppingList(selectedHouse.id);
  };

  const updateQuantity = async (itemId, qty) => {
    const num = parseFloat(qty);
    if (isNaN(num) || num < 0) return;
    await fetch('/api/shopping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_quantity', item_id: itemId, quantity: num }),
    });
    loadShoppingList(selectedHouse.id);
  };

  const removeItem = async (itemId) => {
    await fetch('/api/shopping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'remove', item_id: itemId }),
    });
    loadShoppingList(selectedHouse.id);
  };

  const addCustomItem = async () => {
    if (!newItem.ingredient_id) return;
    await fetch('/api/shopping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_item',
        shopping_list_id: shoppingList.id,
        ingredient_id: parseInt(newItem.ingredient_id),
        quantity: parseFloat(newItem.quantity) || 1,
      }),
    });
    setNewItem({ ingredient_id: '', quantity: 1 });
    setShowAddItem(false);
    loadShoppingList(selectedHouse.id);
  };

  const completeList = async () => {
    await fetch('/api/shopping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'complete', list_id: shoppingList.id }),
    });
    setShoppingList(prev => ({ ...prev, status: 'completed' }));
  };

  if (!houses.length) return <div className="py-4">Loading...</div>;

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Shopping List</h1>
        {shoppingList && shoppingList.status !== 'completed' && (
          <button
            onClick={() => setEditMode(!editMode)}
            className={`px-4 py-2 rounded-lg text-sm font-medium tap-target ${
              editMode ? 'bg-gray-300 text-gray-700' : 'bg-nest-600 text-white'
            }`}
          >
            {editMode ? 'Done Editing' : '✏️ Edit'}
          </button>
        )}
      </div>

      {!selectedHouse ? (
        <div className="space-y-2">
          <p className="text-gray-500 mb-2">Select a house:</p>
          {houses.map(h => (
            <button
              key={h.id}
              onClick={() => loadShoppingList(h.id)}
              className="w-full text-left bg-white rounded-xl border border-gray-200 p-4 shadow-sm tap-target"
            >
              <span className="font-semibold">{h.name}</span>
              <span className="text-sm text-gray-500 ml-2">({h.headcount} girls)</span>
            </button>
          ))}
        </div>
      ) : shoppingList ? (
        <div>
          {/* List header */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg">{selectedHouse.name}</h2>
                <p className="text-sm text-gray-500">
                  {checkedCount}/{shoppingList.items?.length || 0} items checked
                </p>
              </div>
              {shoppingList.status !== 'completed' && (
                <button
                  onClick={completeList}
                  className="bg-cart-600 text-white px-4 py-2 rounded-lg text-sm font-medium tap-target"
                >
                  ✓ Done
                </button>
              )}
            </div>
            {/* Progress bar */}
            <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-cart-500 rounded-full transition-all"
                style={{ width: `${((checkedCount / (shoppingList.items?.length || 1)) * 100)}%` }}
              />
            </div>
          </div>

          {/* Add item button (edit mode) */}
          {editMode && (
            <div className="mb-4">
              {showAddItem ? (
                <div className="bg-white rounded-xl border border-gray-200 p-3">
                  <p className="text-sm font-medium text-gray-700 mb-2">Add item to list:</p>
                  <div className="flex gap-2 mb-2">
                    <select
                      value={newItem.ingredient_id}
                      onChange={e => setNewItem({...newItem, ingredient_id: e.target.value})}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 tap-target"
                    >
                      <option value="">Select ingredient...</option>
                      {ingredients.map(i => (
                        <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={newItem.quantity}
                      onChange={e => setNewItem({...newItem, quantity: e.target.value})}
                      className="w-16 border border-gray-300 rounded-lg px-3 py-2 tap-target text-center"
                      placeholder="Qty"
                      step="0.1"
                      min="0"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={addCustomItem} className="flex-1 bg-cart-600 text-white py-2 rounded-lg font-medium tap-target">
                      Add
                    </button>
                    <button onClick={() => setShowAddItem(false)} className="px-4 py-2 bg-gray-200 rounded-lg tap-target">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowAddItem(true)}
                  className="w-full bg-white rounded-xl border-2 border-dashed border-gray-300 p-3 text-gray-500 tap-target"
                >
                  + Add item to list
                </button>
              )}
            </div>
          )}

          {/* Grouped items */}
          {(() => {
            const grouped = {};
            for (const item of shoppingList.items || []) {
              const cat = item.category || 'Other';
              if (!grouped[cat]) grouped[cat] = [];
              grouped[cat].push(item);
            }
            return Object.entries(grouped).map(([cat, items]) => (
              <div key={cat} className="mb-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2 px-1">{cat}</h3>
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  {items.map(item => (
                    <div
                      key={item.id}
                      className={`px-4 py-3 tap-target flex items-center gap-3 border-b border-gray-100 last:border-b-0 ${
                        item.checked ? 'bg-gray-50' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <button
                        onClick={() => toggleItem(item.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          item.checked ? 'bg-cart-500 border-cart-500' : 'border-gray-300'
                        }`}
                      >
                        {item.checked && <span className="text-white text-sm">✓</span>}
                      </button>

                      {/* Item name */}
                      <span className={`flex-1 ${item.checked ? 'line-through text-gray-400' : ''}`}>
                        {item.ingredient_name}
                      </span>

                      {/* Quantity */}
                      {editMode ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            defaultValue={item.quantity_needed}
                            onBlur={e => {
                              const val = e.target.value;
                              if (parseFloat(val) !== item.quantity_needed) {
                                updateQuantity(item.id, val);
                              }
                            }}
                            onKeyDown={e => {
                              if (e.key === 'Enter') {
                                e.target.blur();
                              }
                            }}
                            className="w-16 border border-nest-300 rounded px-2 py-1 text-center text-sm font-medium text-nest-600"
                            step="0.1"
                            min="0"
                          />
                          <span className="text-xs text-gray-400 w-10">{item.unit}</span>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-red-400 tap-target px-2 text-lg"
                          >✕</button>
                        </div>
                      ) : (
                        <span className={`font-medium text-sm ${item.checked ? 'text-gray-400' : 'text-nest-600'}`}>
                          {item.quantity_needed} {item.unit}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ));
          })()}

          {shoppingList.status === 'completed' && (
            <div className="text-center py-4 text-cart-600">
              <span className="text-2xl">✅</span>
              <p className="font-medium">Shopping complete!</p>
              <p className="text-sm mt-1">Tap "Log Delivery" to record what was delivered.</p>
              <button
                onClick={() => router.push(`/deliveries?house_id=${selectedHouse.id}`)}
                className="mt-3 bg-cart-600 text-white px-6 py-3 rounded-lg font-medium tap-target"
                >
                Log Delivery
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400">
          <span className="text-4xl">🛒</span>
          <p className="mt-2">No active shopping list for {selectedHouse.name}.</p>
          <p className="text-sm mt-1">Create and activate a meal plan first.</p>
          <button
            onClick={() => router.push(`/plan?house_id=${selectedHouse.id}`)}
            className="mt-4 bg-nest-600 text-white px-6 py-3 rounded-lg font-medium tap-target"
          >
            Go to Meal Planner
          </button>
        </div>
      )}
    </div>
  );
}
