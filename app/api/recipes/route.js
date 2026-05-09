// app/api/recipes/route.js
import { NextResponse } from 'next/server';
import { getRecipes, getRecipe, createRecipe, updateRecipe, deleteRecipe, addRecipeIngredient, removeRecipeIngredient, getIngredients } from '../../../lib/db.mjs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (id) {
    return NextResponse.json(getRecipe(id));
  }
  const includeIngredients = searchParams.get('ingredients');
  if (includeIngredients) {
    const recipes = getRecipes();
    for (const r of recipes) {
      r.ingredients = [];
    }
    return NextResponse.json(recipes);
  }
  return NextResponse.json(getRecipes());
}

export async function POST(request) {
  const body = await request.json();
  const id = createRecipe(body);
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(request) {
  const body = await request.json();
  const { id, ...data } = body;
  updateRecipe(id, data);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  deleteRecipe(searchParams.get('id'));
  return NextResponse.json({ ok: true });
}

// POST /api/recipes/ingredient
export async function POST_ingredient(request) {
  const body = await request.json();
  addRecipeIngredient(body);
  return NextResponse.json({ ok: true });
}
