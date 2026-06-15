'use server';

import prisma from '@/lib/db/prisma';
import { revalidatePath } from 'next/cache';
import { projectSchema } from '@/lib/schemas';
import { deleteUploadedFile, deleteUploadedFiles } from '@/lib/uploads';

export async function getProjects(page = 1, limit = 6, categoryId?: string) {
  const skip = (page - 1) * limit;

  try {
    const where: any = {};
    if (categoryId && categoryId !== 'all') {
      where.categoryId = categoryId;
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { 
          category: true,
          images: true 
        } as any
      }),
      prisma.project.count({ where }),
    ]);

    return {
      projects,
      total,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    return { projects: [], total: 0, totalPages: 0 };
  }
}

export async function getProjectById(id: string) {
  try {
    return await prisma.project.findUnique({
      where: { id },
      include: {
        category: true,
        images: true
      } as any
    });
  } catch (error) {
    console.error('Failed to fetch project:', error);
    return null;
  }
}

export async function getNextProject(excludeId: string) {
  try {
    return await prisma.project.findFirst({
      where: { id: { not: excludeId } },
      orderBy: { createdAt: 'desc' },
    });
  } catch (error) {
    console.error('Failed to fetch next project:', error);
    return null;
  }
}


export async function createProject(data: unknown) {
  const parsed = projectSchema.safeParse(data);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    const { gallery, categoryId, year, ...projectData } = parsed.data;
    const yearValue = year || String(new Date().getFullYear());

    const project = await prisma.$transaction(async (tx: any) => {
      // Create without year — Prisma client may not have this field regenerated yet.
      const created = await tx.project.create({
        data: {
          ...projectData,
          categoryId: categoryId || null,
        },
      });
      // Write year via raw SQL so it works regardless of client generation state.
      await tx.$executeRawUnsafe(
        'UPDATE "Project" SET "year" = ? WHERE "id" = ?',
        yearValue,
        created.id
      );
      if (gallery.length > 0) {
        await tx.projectImage.createMany({
          data: gallery.map((url: string) => ({ url, projectId: created.id })),
        });
      }
      return created;
    });

    revalidatePath('/system/projects');
    revalidatePath('/', 'layout');
    return { success: true, id: project.id };
  } catch (error: any) {
    console.error('Failed to create project:', error);
    const msg = process.env.NODE_ENV === 'development'
      ? (error?.message ?? 'Ошибка при создании проекта')
      : 'Ошибка при создании проекта';
    return { success: false, error: msg };
  }
}

export async function updateProject(id: string, data: unknown) {
  const parsed = projectSchema.safeParse(data);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    const { gallery, categoryId, year, ...projectData } = parsed.data;

    // Snapshot existing images so we can clean up replaced files after update
    const existing = await prisma.project.findUnique({
      where: { id },
      include: { images: true } as any,
    });
    const previousCover = (existing as any)?.coverImage as string | null | undefined;
    const previousGallery: string[] = ((existing as any)?.images || []).map((i: any) => i.url);

    const yearValue = year || String(new Date().getFullYear());

    // Use interactive transaction to guarantee atomicity.
    // year is written via raw SQL because the Prisma client may not have been
    // regenerated yet after the schema change (prisma generate requires dev server restart).
    await prisma.$transaction(async (tx: any) => {
      await tx.projectImage.deleteMany({ where: { projectId: id } });
      await tx.project.update({
        where: { id },
        data: {
          ...projectData,
          categoryId: categoryId || null,
        },
      });
      // Write year directly — bypasses Prisma client field validation.
      await tx.$executeRawUnsafe(
        'UPDATE "Project" SET "year" = ? WHERE "id" = ?',
        yearValue,
        id
      );
      if (gallery.length > 0) {
        await tx.projectImage.createMany({
          data: gallery.map((url: string) => ({ url, projectId: id })),
        });
      }
    });

    // Cleanup: cover image swapped
    const newCover = (projectData as any).coverImage as string | undefined;
    if (previousCover && previousCover !== newCover) {
      await deleteUploadedFile(previousCover);
    }
    // Cleanup: any gallery image no longer referenced
    const newGallerySet = new Set(gallery);
    const orphans = previousGallery.filter((u) => !newGallerySet.has(u));
    if (orphans.length) await deleteUploadedFiles(orphans);

    revalidatePath('/system/projects');
    revalidatePath(`/projects/${id}`);
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error: any) {
    console.error('Failed to update project:', error);
    const msg = process.env.NODE_ENV === 'development'
      ? (error?.message ?? 'Ошибка при обновлении проекта')
      : 'Ошибка при обновлении проекта';
    return { success: false, error: msg };
  }
}

export async function deleteProject(id: string) {
  try {
    // Capture image URLs before deletion (cascade removes ProjectImage rows)
    const existing = await prisma.project.findUnique({
      where: { id },
      include: { images: true } as any,
    });

    await prisma.project.delete({ where: { id } });

    if (existing) {
      const urls: string[] = [
        (existing as any).coverImage,
        ...((existing as any).images || []).map((i: any) => i.url),
      ];
      await deleteUploadedFiles(urls);
    }

    revalidatePath('/system/projects');
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete project:', error);
    return { success: false, error: 'Ошибка при удалении проекта' };
  }
}
