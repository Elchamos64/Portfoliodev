import { NextResponse } from 'next/server';
import { ApiError, checkId, readJson, requireAdmin, route } from '@/lib/api';
import dbConnect from '@/lib/mongodb';
import Contact from '@/lib/models/Contact';

type Context = { params: Promise<{ id: string }> };

const notFound = () => new ApiError(404, 'Message not found.');

// PATCH — mark a message read/unread. Body: { read: boolean }
export const PATCH = route('update the message', async (request, { params }: Context) => {
  await requireAdmin(request);
  const { id } = await params;
  checkId(id, 'Message');
  const { read } = await readJson(request);
  if (typeof read !== 'boolean') throw new ApiError(400, '`read` must be a boolean');

  await dbConnect();
  const contact = await Contact.findByIdAndUpdate(id, { read }, { new: true });
  if (!contact) throw notFound();
  return NextResponse.json(contact);
});

// DELETE — remove a message
export const DELETE = route('delete the message', async (request, { params }: Context) => {
  await requireAdmin(request);
  const { id } = await params;
  checkId(id, 'Message');

  await dbConnect();
  if (!(await Contact.findByIdAndDelete(id))) throw notFound();
  return NextResponse.json({ message: 'Message deleted' });
});
