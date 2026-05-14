'use server';

import prisma from '@/lib/db/prisma';
import { revalidatePath } from 'next/cache';
import { serviceSchema } from '@/lib/schemas';
import { deleteUploadedFile } from '@/lib/uploads';

export async function getServices() {
  try {
    return await prisma.service.findMany({
      orderBy: { order: 'asc' }
    });
  } catch (error) {
    console.error('Failed to fetch services:', error);
    return [];
  }
}

export async function createService(formData: FormData) {
  const raw = {
    titleRu: formData.get('titleRu') as string,
    titleEn: formData.get('titleEn') as string,
    titleKg: formData.get('titleKg') as string,
    descRu: formData.get('descRu') as string,
    descEn: formData.get('descEn') as string,
    descKg: formData.get('descKg') as string,
    detailsRu: formData.get('detailsRu') as string,
    detailsEn: formData.get('detailsEn') as string,
    detailsKg: formData.get('detailsKg') as string,
    iconName: (formData.get('iconName') as string) || 'Map',
    imageUrl: formData.get('imageUrl') as string,
    category: (formData.get('category') as string) || 'Classic',
  };

  const parsed = serviceSchema.safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    const count = await prisma.service.count();
    await prisma.service.create({
      data: {
        ...parsed.data,
        titleEn: parsed.data.titleEn || null,
        titleKg: parsed.data.titleKg || null,
        descEn: parsed.data.descEn || null,
        descKg: parsed.data.descKg || null,
        detailsRu: parsed.data.detailsRu || null,
        detailsEn: parsed.data.detailsEn || null,
        detailsKg: parsed.data.detailsKg || null,
        imageUrl: parsed.data.imageUrl || null,
        order: count + 1,
      },
    });

    revalidatePath('/', 'layout');
    revalidatePath('/[locale]', 'layout');
    revalidatePath('/admin/services', 'page');
    return { success: true };
  } catch (error) {
    console.error('Failed to create service:', error);
    return { success: false, error: 'Ошибка при создании в базе данных' };
  }
}

export async function updateService(id: string, formData: FormData) {
  const raw = {
    titleRu: formData.get('titleRu') as string,
    titleEn: formData.get('titleEn') as string,
    titleKg: formData.get('titleKg') as string,
    descRu: formData.get('descRu') as string,
    descEn: formData.get('descEn') as string,
    descKg: formData.get('descKg') as string,
    detailsRu: formData.get('detailsRu') as string,
    detailsEn: formData.get('detailsEn') as string,
    detailsKg: formData.get('detailsKg') as string,
    iconName: (formData.get('iconName') as string) || 'Map',
    imageUrl: formData.get('imageUrl') as string,
    category: (formData.get('category') as string) || 'Classic',
  };

  const parsed = serviceSchema.safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    // Capture the previous image so we can clean it up after a successful update
    const previous = await prisma.service.findUnique({
      where: { id },
      select: { imageUrl: true },
    });

    await prisma.service.update({
      where: { id },
      data: {
        ...parsed.data,
        titleEn: parsed.data.titleEn || null,
        titleKg: parsed.data.titleKg || null,
        descEn: parsed.data.descEn || null,
        descKg: parsed.data.descKg || null,
        detailsRu: parsed.data.detailsRu || null,
        detailsEn: parsed.data.detailsEn || null,
        detailsKg: parsed.data.detailsKg || null,
        imageUrl: parsed.data.imageUrl || null,
      },
    });

    // Delete the old uploaded file if it was replaced or cleared
    if (previous?.imageUrl && previous.imageUrl !== (parsed.data.imageUrl || null)) {
      await deleteUploadedFile(previous.imageUrl);
    }

    revalidatePath('/', 'layout');
    revalidatePath('/[locale]', 'layout');
    revalidatePath('/admin/services', 'page');
    return { success: true };
  } catch (error) {
    console.error('Failed to update service:', error);
    return { success: false, error: 'Ошибка при обновлении данных' };
  }
}

export async function deleteService(id: string) {
  try {
    const existing = await prisma.service.findUnique({
      where: { id },
      select: { imageUrl: true },
    });

    await prisma.service.delete({ where: { id } });

    if (existing?.imageUrl) {
      await deleteUploadedFile(existing.imageUrl);
    }

    revalidatePath('/', 'layout');
    revalidatePath('/[locale]', 'layout');
    revalidatePath('/admin/services', 'page');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete service:', error);
    return { success: false, error: 'Ошибка при удалении' };
  }
}
