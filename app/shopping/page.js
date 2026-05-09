// app/shopping/page.js — Shopping list
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ShoppingPage() {
  const router = useRouter();
  const [houses, setHouses] = useState([]);
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [shoppingList, setShoppingList] = useState(null);
  const [checkedCount, setCheckedCount] = useState(0);

  useEffect(() => {
    fetch('/api/houses').then(r => r.json()).then(setHouses);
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
  };

  const toggleItem = async (itemId) => {
    await fetch('/api/shopping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', item_id: itemId }),
    });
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
      <h1 className="text-xl font-bold mb-4">Shopping List</h1>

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
                    <button
                      key={item.id}
                      onClick={() => toggleItem(item.id)}
                      className={`w-full text-left px-4 py-3 tap-target flex items-center gap-3 border-b border-gray-100 last:border-b-0 ${
                        item.checked ? 'bg-gray-50' : ''
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                        item.checked ? 'bg-cart-500 border-cart-500' : 'border-gray-300'
                      }`}>
                        {item.checked && <span className="text-white text-sm">✓</span>}
                      </span>
                      <span className={`flex-1 ${item.checked ? 'line-through text-gray-400' : ''}`}>
                        {item.ingredient_name}
                      </span>
                      <span className={`font-medium text-sm ${item.checked ? 'text-gray-400' : 'text-nest-600'}`}>
                        {item.quantity_needed} {item.unit}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ));
          })()}

          {shoppingList.status === 'completed' && (
            <div className="text-center py-4 text-cart-600">
              <span className="text-2xl">✅</span>
              <p className="font-medium">Shopping complete!</p>
              <p className="text-sm">Tap "Log Delivery" to record what was delivered.</p>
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
