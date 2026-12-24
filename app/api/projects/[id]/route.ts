import { NextResponse } from 'next/server';
import { ApiError, checkId, readJson, requireAdmin, route } from '@/lib/api';
import dbConnect from '@/lib/mongodb';
import Project from '@/lib/models/Project';
import { getProject, revalidateProjectPages } from '@/lib/projects';
import { parseProject } from '@/lib/validate';

type Context = { params: Promise<{ id: string }> };

const notFound = () => new ApiError(404, 'Project not found.');

export const GET = route('load the project', async (_request, { params }: Context) => {
  const project = await getProject((await params).id);
  if (!project) throw notFound();
  return NextResponse.json(project);
});

// PUT changes only the fields that are sent (admin only)
export const PUT = route('save the project', async (request, { params }: Context) => {
  await requireAdmin(request);
  const { id } = await params;
  checkId(id, 'Project');
  const data = parseProject(await readJson(request));

  await dbConnect();
  const project = await Project.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!project) throw notFound();
  revalidateProjectPages();
  return NextResponse.json(project);
});

export const DELETE = route('delete the project', async (request, { params }: Context) => {
  await requireAdmin(request);
  const { id } = await params;
  checkId(id, 'Project');

  await dbConnect();
  if (!(await Project.findByIdAndDelete(id))) throw notFound();
  revalidateProjectPages();
  return NextResponse.json({ message: 'Project deleted successfully' });
});
