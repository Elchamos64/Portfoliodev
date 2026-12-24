import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Contact from '@/lib/models/Contact';
import { verifyAdmin } from '@/lib/auth';

type Params = { params: Promise<{ id: string }> };

// PATCH — mark a message read/unread. Body: { read: boolean }
export async function PATCH(request: NextRequest, { params }: Params) {
  if (!(await verifyAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { read } = await request.json();
    if (typeof read !== 'boolean') {
      return NextResponse.json({ error: '`read` must be a boolean' }, { status: 400 });
    }

    await dbConnect();
    const { id } = await params;
    const contact = await Contact.findByIdAndUpdate(id, { read }, { new: true });
    if (!contact) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }
    return NextResponse.json(contact);
  } catch (error) {
    console.error('Error updating message:', error);
    return NextResponse.json({ error: 'Failed to update message' }, { status: 500 });
  }
}

// DELETE — remove a message
export async function DELETE(request: NextRequest, { params }: Params) {
  if (!(await verifyAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const { id } = await params;
    const contact = await Contact.findByIdAndDelete(id);
    if (!contact) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Message deleted' });
  } catch (error) {
    console.error('Error deleting message:', error);
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 });
  }
}
