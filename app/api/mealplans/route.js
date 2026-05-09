// app/api/mealplans/route.js
import { NextResponse } from 'next/server';
import {
  getMealPlans, getMealPlan, getActiveMealPlan,
  createMealPlan, activateMealPlan, addMealPlanEntry, removeMealPlanEntry, deleteMealPlan,
  generateShoppingList
} from '../../../lib/db.mjs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const houseId = searchParams.get('house_id');
  const id = searchParams.get('id');

  if (id) return NextResponse.json(getMealPlan(id));
  if (houseId === 'active') {
    // return active for all houses — handled differently
    return NextResponse.json({ error: 'use house_id param' });
  }
  if (houseId) return NextResponse.json(getMealPlans(houseId));
  return NextResponse.json([]);
}

export async function POST(request) {
  const body = await request.json();
  const action = body.action;

  if (action === 'add_entry') {
    const id = addMealPlanEntry(body);
    return NextResponse.json({ id }, { status: 201 });
  }

  if (action === 'activate') {
    activateMealPlan(body.id);
    return NextResponse.json({ ok: true });
  }

  if (action === 'generate_shopping') {
    const listId = generateShoppingList(body);
    return NextResponse.json({ listId }, { status: 201 });
  }

  if (action === 'create') {
    const id = createMealPlan(body);
    return NextResponse.json({ id }, { status: 201 });
  }

  return NextResponse.json({ error: 'unknown action' }, { status: 400 });
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const entryId = searchParams.get('entry_id');
  const id = searchParams.get('id');

  if (entryId) {
    removeMealPlanEntry(entryId);
    return NextResponse.json({ ok: true });
  }
  if (id) {
    deleteMealPlan(id);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: 'missing id or entry_id' }, { status: 400 });
}
