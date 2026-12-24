import { revalidatePath } from 'next/cache';
import { isValidObjectId } from 'mongoose';
import dbConnect from '@/lib/mongodb';
import ProjectModel from '@/lib/models/Project';
import type { Project } from '@/types';

// These run while pages are being pre-built, not on each visit. They deliberately let database
// errors throw: Next.js then keeps serving the last good page instead of caching an empty one.

const plain = <T,>(value: unknown): T => JSON.parse(JSON.stringify(value));

export async function getProjects(filter: { featured?: boolean } = {}): Promise<Project[]> {
  await dbConnect();
  return plain(await ProjectModel.find(filter).sort({ order: 1, createdAt: -1 }).lean());
}

export async function getProject(id: string): Promise<Project | null> {
  if (!isValidObjectId(id)) return null;
  await dbConnect();
  return plain(await ProjectModel.findById(id).lean());
}

/** Rebuild the public pages that show projects. Call after any admin edit. */
export function revalidateProjectPages() {
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath('/projects/[id]', 'page');
}
