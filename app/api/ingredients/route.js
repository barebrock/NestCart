// app/api/ingredients/route.js
import { NextResponse } from 'next/server';
import { getIngredients, getIngredientsByCategory, createIngredient, addRecipeIngredient, removeRecipeIngredient } from '../../../lib/db.mjs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const grouped = searchParams.get('grouped');
  if (grouped) return NextResponse.json(getIngredientsByCategory());
  return NextResponse.json(getIngredients());
}

export async function POST(request) {
  const body = await request.json();
  if (body.action === 'create') {
    const id = createIngredient(body);
    return NextResponse.json({ id }, { status: 201 });
  }
  if (body.action === 'add_to_recipe') {
    addRecipeIngredient(body);
    return NextResponse.json({ ok: true });
  }
  if (body.action === 'remove_from_recipe') {
    removeRecipeIngredient(body.recipe_id, body.ingredient_id);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: 'unknown action' }, { status: 400 });
}
