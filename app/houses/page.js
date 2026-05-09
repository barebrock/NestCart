// app/houses/page.js — Houses management
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function HousesPage() {
  const [houses, setHouses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', headcount: 6, address: '', notes: '' });

  const loadHouses = async () => {
    const res = await fetch('/api/houses');
    const data = await res.json();
    setHouses(data);
  };

  useEffect(() => { loadHouses(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch('/api/houses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm({ name: '', headcount: 6, address: '', notes: '' });
    setShowForm(false);
    loadHouses();
  };

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Houses</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-nest-600 text-white px-4 py-2 rounded-lg text-sm font-medium tap-target"
        >
          {showForm ? 'Cancel' : '+ Add House'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-4 mb-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">House Name</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 tap-target"
              placeholder="e.g., Cashman"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Headcount</label>
            <input
              type="number"
              value={form.headcount}
              onChange={e => setForm({...form, headcount: parseInt(e.target.value)})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 tap-target"
              min="1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input
              type="text"
              value={form.address}
              onChange={e => setForm({...form, address: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 tap-target"
              placeholder="Street address"
            />
          </div>
          <button type="submit" className="w-full bg-nest-600 text-white py-3 rounded-lg font-medium tap-target">
            Save House
          </button>
        </form>
      )}

      <div className="space-y-3">
        {houses.map(house => (
          <Link
            key={house.id}
            href={`/plan?house_id=${house.id}`}
            className="block bg-white rounded-xl border border-gray-200 p-4 shadow-sm active:bg-gray-50"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg">{house.name}</h3>
                {house.address && <p className="text-sm text-gray-500">{house.address}</p>}
              </div>
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {house.headcount} girls
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
