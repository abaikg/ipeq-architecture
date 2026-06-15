'use server';

import prisma from '@/lib/db/prisma';
import { revalidatePath } from 'next/cache';
import { testimonialSchema } from '@/lib/schemas';

export async function getTestimonials(onlyPublished = true) {
  try {
    return await prisma.testimonial.findMany({
      where: onlyPublished ? { published: true } : {},
      orderBy: { order: 'asc' },
    });
  } catch (error) {
    console.error('Failed to fetch testimonials:', error);
    return [];
  }
}

export async function createTestimonial(formData: FormData) {
  const raw = {
    nameRu: formData.get('nameRu') as string,
    nameKg: formData.get('nameKg') as string,
    textRu: formData.get('textRu') as string,
    textKg: formData.get('textKg') as string,
    role: formData.get('role') as string,
    avatar: formData.get('avatar') as string,
    order: Number(formData.get('order') ?? 0),
  };

  const parsed = testimonialSchema.safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    await prisma.testimonial.create({
      data: {
        nameRu: parsed.data.nameRu,
        nameKg: parsed.data.nameKg || null,
        textRu: parsed.data.textRu,
        textKg: parsed.data.textKg || null,
        role: parsed.data.role || null,
        avatar: parsed.data.avatar || null,
        order: parsed.data.order,
      },
    });

    revalidatePath('/system/testimonials');
    return { success: true };
  } catch (error) {
    console.error('Failed to create testimonial:', error);
    return { success: false, error: 'Ошибка при создании' };
  }
}

export async function updateTestimonial(id: string, formData: FormData) {
  const raw = {
    nameRu: formData.get('nameRu') as string,
    nameKg: formData.get('nameKg') as string,
    textRu: formData.get('textRu') as string,
    textKg: formData.get('textKg') as string,
    role: formData.get('role') as string,
    avatar: formData.get('avatar') as string,
    order: Number(formData.get('order') ?? 0),
  };

  const parsed = testimonialSchema.safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    await prisma.testimonial.update({
      where: { id },
      data: {
        nameRu: parsed.data.nameRu,
        nameKg: parsed.data.nameKg || null,
        textRu: parsed.data.textRu,
        textKg: parsed.data.textKg || null,
        role: parsed.data.role || null,
        avatar: parsed.data.avatar || null,
        order: parsed.data.order,
      },
    });

    revalidatePath('/system/testimonials');
    return { success: true };
  } catch (error) {
    console.error('Failed to update testimonial:', error);
    return { success: false, error: 'Ошибка при обновлении' };
  }
}

export async function deleteTestimonial(id: string) {
  try {
    await prisma.testimonial.delete({ where: { id } });
    revalidatePath('/system/testimonials');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete testimonial:', error);
    return { success: false, error: 'Ошибка при удалении' };
  }
}

export async function toggleTestimonialPublished(id: string) {
  try {
    const item = await prisma.testimonial.findUnique({ where: { id }, select: { published: true } });
    if (!item) return { success: false, error: 'Не найдено' };

    await prisma.testimonial.update({
      where: { id },
      data: { published: !item.published },
    });

    revalidatePath('/system/testimonials');
    return { success: true };
  } catch (error) {
    console.error('Failed to toggle testimonial:', error);
    return { success: false, error: 'Ошибка' };
  }
}
