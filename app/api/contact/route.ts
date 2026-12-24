import { NextResponse } from 'next/server';
import { readJson, requireAdmin, route } from '@/lib/api';
import dbConnect from '@/lib/mongodb';
import Contact from '@/lib/models/Contact';
import { parseContact } from '@/lib/validate';

// POST contact form submission
export const POST = route('send your message', async (request) => {
  const data = parseContact(await readJson(request));

  await dbConnect();
  const contact = await Contact.create(data);
  return NextResponse.json(
    { message: 'Contact form submitted successfully', contact },
    { status: 201 },
  );
});

// GET all contact submissions (admin only — these contain visitors' personal info)
export const GET = route('load messages', async (request) => {
  await requireAdmin(request);
  await dbConnect();
  return NextResponse.json(await Contact.find().sort({ createdAt: -1 }));
});
