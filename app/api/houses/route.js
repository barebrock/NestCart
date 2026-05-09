// app/api/houses/route.js
import { NextResponse } from 'next/server';
import { getHouses, createHouse, updateHouse, deleteHouse } from '../../../lib/db.mjs';

export async function GET() {
  return NextResponse.json(getHouses());
}

export async function POST(request) {
  const body = await request.json();
  const id = createHouse(body);
  return NextResponse.json({ id }, { status: 201 });
}

export async function PUT(request) {
  const body = await request.json();
  updateHouse(body.id, body);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  deleteHouse(searchParams.get('id'));
  return NextResponse.json({ ok: true });
}
