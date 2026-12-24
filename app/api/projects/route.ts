import { NextResponse } from 'next/server';
import { readJson, requireAdmin, route } from '@/lib/api';
import dbConnect from '@/lib/mongodb';
import Project from '@/lib/models/Project';
import { getProjects, revalidateProjectPages } from '@/lib/projects';
import { parseProject } from '@/lib/validate';

// GET all projects (?featured=true for just the home page ones)
export const GET = route('load projects', async (request) => {
  const featured = request.nextUrl.searchParams.get('featured') === 'true';
  return NextResponse.json(await getProjects(featured ? { featured } : {}));
});

// POST a new project (admin only)
export const POST = route('create the project', async (request) => {
  await requireAdmin(request);
  const data = parseProject(await readJson(request), { create: true });

  await dbConnect();
  const project = await Project.create(data);
  revalidateProjectPages();
  return NextResponse.json(project, { status: 201 });
});
