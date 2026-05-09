// app/api/deliveries/route.js
import { NextResponse } from 'next/server';
import { getDeliveries, getDelivery, createDelivery, addDeliveryItem, deleteDelivery } from '../../../lib/db.mjs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const houseId = searchParams.get('house_id');
  const id = searchParams.get('id');

  if (id) return NextResponse.json(getDelivery(id));
  if (houseId) return NextResponse.json(getDeliveries(houseId));
  return NextResponse.json([]);
}

export async function POST(request) {
  const body = await request.json();
  if (body.action === 'create') {
    const id = createDelivery(body);
    return NextResponse.json({ id }, { status: 201 });
  }
  if (body.action === 'add_item') {
    addDeliveryItem(body);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: 'unknown action' }, { status: 400 });
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  deleteDelivery(searchParams.get('id'));
  return NextResponse.json({ ok: true });
}
