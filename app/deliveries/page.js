// app/deliveries/page.js — Delivery logger
'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

export default function DeliveriesPage() {
  const searchParams = useSearchParams();
  const houseIdParam = searchParams.get('house_id');

  const [houses, setHouses] = useState([]);
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ delivered_by: '', notes: '' });
  const [items, setItems] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [newItem, setNewItem] = useState({ ingredient_id: '', quantity: 1, price: '' });

  useEffect(() => {
    fetch('/api/houses').then(r => r.json()).then(setHouses);
    fetch('/api/ingredients').then(r => r.json()).then(setIngredients);
  }, []);

  useEffect(() => {
    if (houseIdParam) {
      const house = houses.find(h => h.id === parseInt(houseIdParam));
      if (house) selectHouse(house);
    }
  }, [houses, houseIdParam]);

  const selectHouse = async (house) => {
    setSelectedHouse(house);
    const res = await fetch(`/api/deliveries?house_id=${house.id}`);
    setDeliveries(await res.json());
  };

  const createDelivery = async (e) => {
    e.preventDefault();
    if (!selectedHouse) return;
    const res = await fetch('/api/deliveries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create',
        house_id: selectedHouse.id,
        delivered_by: form.delivered_by,
        notes: form.notes,
      }),
    });
    const { id } = await res.json();
    // Add items
    for (const item of items) {
      const ingr = ingredients.find(i => i.id === item.ingredient_id);
      await fetch('/api/deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_item',
          delivery_id: id,
          ingredient_id: item.ingredient_id,
          quantity_received: item.quantity,
          unit: ingr?.unit || 'each',
          price: item.price ? parseFloat(item.price) : null,
        }),
      });
    }
    setForm({ delivered_by: '', notes: '' });
    setItems([]);
    setShowForm(false);
    // Reload deliveries
    const res = await fetch(`/api/deliveries?house_id=${selectedHouse.id}`);
    setDeliveries(await res.json());
  };

  const addItem = () => {
    if (!newItem.ingredient_id) return;
    setItems([...items, { ...newItem, quantity: parseFloat(newItem.quantity) }]);
    setNewItem({ ingredient_id: '', quantity: 1, price: '' });
  };

  const removeItem = (idx) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  if (!houses.length) return <div className="py-4">Loading...</div>;

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Deliveries</h1>
        {selectedHouse && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-cart-600 text-white px-4 py-2 rounded-lg text-sm font-medium tap-target"
          >
            {showForm ? 'Cancel' : '+ Log Delivery'}
          </button>
        )}
      </div>

      {!selectedHouse ? (
        <div className="space-y-2">
          <p className="text-gray-500 mb-2">Select a house:</p>
          {houses.map(h => (
            <button
              key={h.id}
              onClick={() => selectHouse(h)}
              className="w-full text-left bg-white rounded-xl border border-gray-200 p-4 shadow-sm tap-target"
            >
              <span className="font-semibold">{h.name}</span>
              <span className="text-sm text-gray-500 ml-2">({h.headcount} girls)</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          {/* Delivery form */}
          {showForm && (
            <form onSubmit={createDelivery} className="bg-white rounded-xl border border-gray-200 p-4 mb-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivered by</label>
                <input
                  type="text"
                  value={form.delivered_by}
                  onChange={e => setForm({...form, delivered_by: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 tap-target"
                  placeholder="Staff name"
                  required
                />
              </div>

              {/* Add items */}
              <div className="border-t border-gray-200 pt-3">
                <p className="text-sm font-medium text-gray-700 mb-2">Items delivered</p>
                <div className="flex gap-2 mb-2">
                  <select
                    value={newItem.ingredient_id}
                    onChange={e => setNewItem({...newItem, ingredient_id: e.target.value})}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 tap-target"
                  >
                    <option value="">Select item...</option>
                    {ingredients.map(i => (
                      <option key={i.id} value={i.id}>{i.name}</option>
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
                  <input
                    type="number"
                    value={newItem.price}
                    onChange={e => setNewItem({...newItem, price: e.target.value})}
                    className="w-20 border border-gray-300 rounded-lg px-3 py-2 tap-target text-center"
                    placeholder="$"
                    step="0.01"
                    min="0"
                  />
                  <button type="button" onClick={addItem} className="bg-gray-200 px-3 py-2 rounded-lg tap-target">
                    +
                  </button>
                </div>
                {items.map((item, idx) => {
                  const ingr = ingredients.find(i => i.id === item.ingredient_id);
                  return (
                    <div key={idx} className="flex items-center justify-between py-1 text-sm">
                      <span>{ingr?.name} — {item.quantity} {ingr?.unit}</span>
                      <div className="flex items-center gap-2">
                        {item.price && <span className="text-gray-500">${item.price}</span>}
                        <button type="button" onClick={() => removeItem(idx)} className="text-red-500 tap-target px-2">✕</button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm({...form, notes: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 tap-target"
                  placeholder="Any notes..."
                  rows="2"
                />
              </div>

              <button type="submit" className="w-full bg-cart-600 text-white py-3 rounded-lg font-medium tap-target">
                Save Delivery
              </button>
            </form>
          )}

          {/* Delivery history */}
          <div className="space-y-3">
            {deliveries.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <span className="text-4xl">📦</span>
                <p className="mt-2">No deliveries logged yet.</p>
              </div>
            ) : (
              deliveries.map(delivery => (
                <div key={delivery.id} className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium">{new Date(delivery.delivered_at + 'Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      <p className="text-sm text-gray-500">by {delivery.delivered_by || 'Unknown'}</p>
                    </div>
                  </div>
                  {delivery.notes && (
                    <p className="text-sm text-gray-600 mb-2">{delivery.notes}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
