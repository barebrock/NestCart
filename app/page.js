// app/page.js — Dashboard
import { getHouses, getActiveMealPlan, getActiveShoppingList, getDeliveries } from '../lib/db.mjs';
import Link from 'next/link';

function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'Z');
  const now = new Date();
  const diff = now - date;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split('T')[0];
}

export default function Dashboard() {
  const houses = getHouses();
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const weekStart = getWeekStart();

  return (
    <div className="py-4">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-2xl">🛒</span>
          <h1 className="text-2xl font-bold text-nest-700">NestCart</h1>
        </div>
        <p className="text-gray-500 text-sm">{today}</p>
      </div>

      {/* House Cards */}
      <div className="space-y-3 mb-6">
        <h2 className="text-lg font-semibold text-gray-700">Your Houses</h2>
        {houses.map((house) => {
          const plan = getActiveMealPlan(house.id);
          const shopping = getActiveShoppingList(house.id);
          const deliveries = getDeliveries(house.id);
          const lastDelivery = deliveries?.[0];

          return (
            <Link
              key={house.id}
              href={`/houses?id=${house.id}`}
              className="block bg-white rounded-xl border border-gray-200 p-4 shadow-sm active:bg-gray-50"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-lg">{house.name}</h3>
                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  {house.headcount} girls
                </span>
              </div>

              <div className="space-y-1 text-sm">
                {plan ? (
                  <div className="flex items-center gap-2">
                    <span className="text-cart-500">📋</span>
                    <span className="text-gray-600">Meal plan active — Week of {plan.week_start}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-500">⚠️</span>
                    <span className="text-gray-600">No meal plan for this week</span>
                  </div>
                )}

                {shopping ? (
                  <div className="flex items-center gap-2">
                    <span className="text-blue-500">🛒</span>
                    <span className="text-gray-600">
                      Shopping list: {shopping.items?.length || '?'} items
                    </span>
                  </div>
                ) : null}

                {lastDelivery ? (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">📦</span>
                    <span className="text-gray-500">Last delivery: {formatRelativeTime(lastDelivery.delivered_at)}</span>
                  </div>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/plan" className="bg-nest-50 border border-nest-200 rounded-xl p-4 text-center active:bg-nest-100">
            <span className="text-2xl">📋</span>
            <p className="text-sm font-medium mt-1 text-nest-700">Plan Meals</p>
          </Link>
          <Link href="/shopping" className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center active:bg-blue-100">
            <span className="text-2xl">🛒</span>
            <p className="text-sm font-medium mt-1 text-blue-700">Shopping List</p>
          </Link>
          <Link href="/deliveries" className="bg-cart-50 border border-cart-200 rounded-xl p-4 text-center active:bg-cart-100">
            <span className="text-2xl">📦</span>
            <p className="text-sm font-medium mt-1 text-cart-700">Log Delivery</p>
          </Link>
          <Link href="/recipes" className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-center active:bg-purple-100">
            <span className="text-2xl">📖</span>
            <p className="text-sm font-medium mt-1 text-purple-700">Recipes</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
