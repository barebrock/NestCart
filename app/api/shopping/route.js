// app/api/shopping/route.js
import { NextResponse } from 'next/server';
import { getShoppingList, getActiveShoppingList, toggleShoppingItem, updateShoppingItem, removeShoppingItem, addCustomShoppingItem, completeShoppingList } from '../../../lib/db.mjs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const houseId = searchParams.get('house_id');

  if (id) return NextResponse.json(getShoppingList(id));
  if (houseId) return NextResponse.json(getActiveShoppingList(houseId));
  return NextResponse.json(null);
}

export async function POST(request) {
  const body = await request.json();
  if (body.action === 'toggle') {
    toggleShoppingItem(body.item_id);
    return NextResponse.json({ ok: true });
  }
  if (body.action === 'update_quantity') {
    updateShoppingItem(body.item_id, body.quantity);
    return NextResponse.json({ ok: true });
  }
  if (body.action === 'remove') {
    removeShoppingItem(body.item_id);
    return NextResponse.json({ ok: true });
  }
  if (body.action === 'add_item') {
    addCustomShoppingItem(body);
    return NextResponse.json({ ok: true });
  }
  if (body.action === 'complete') {
    completeShoppingList(body.list_id);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: 'unknown action' }, { status: 400 });
}
