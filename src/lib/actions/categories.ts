'use server';

import prisma from '@/lib/db/prisma';
import { revalidatePath } from 'next/cache';
import { categorySchema } from '@/lib/schemas';

export async function getCategories() {
  try {
    return await prisma.category.findMany({
      orderBy: { nameRu: 'asc' },
      include: {
        _count: {
          select: { projects: true }
        }
      }
    });
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return [];
  }
}

export async function createCategory(formData: FormData) {
  const raw = {
    nameRu: formData.get('nameRu') as string,
    nameEn: formData.get('nameEn') as string,
    nameKg: formData.get('nameKg') as string,
  };

  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    await prisma.category.create({
      data: {
        nameRu: parsed.data.nameRu,
        nameEn: parsed.data.nameEn || null,
        nameKg: parsed.data.nameKg || null,
      },
    });

    revalidatePath('/system');
    return { success: true };
  } catch (error) {
    console.error('Failed to create category:', error);
    return { success: false, error: 'Ошибка при создании' };
  }
}

export async function updateCategory(id: string, formData: FormData) {
  const raw = {
    nameRu: formData.get('nameRu') as string,
    nameEn: formData.get('nameEn') as string,
    nameKg: formData.get('nameKg') as string,
  };

  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    await prisma.category.update({
      where: { id },
      data: {
        nameRu: parsed.data.nameRu,
        nameEn: parsed.data.nameEn || null,
        nameKg: parsed.data.nameKg || null,
      },
    });

    revalidatePath('/system');
    return { success: true };
  } catch (error) {
    console.error('Failed to update category:', error);
    return { success: false, error: 'Ошибка при обновлении' };
  }
}

export async function deleteCategory(id: string) {
  try {
    // Check if category has projects
    const count = await prisma.project.count({
      where: { categoryId: id }
    });

    if (count > 0) {
      return { success: false, error: 'Нельзя удалить категорию, в которой есть проекты' };
    }

    await prisma.category.delete({
      where: { id }
    });

    revalidatePath('/system');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete category:', error);
    return { success: false, error: 'Ошибка при удалении' };
  }
}
