'use server';

import prisma from '@/lib/db/prisma';
import { revalidatePath } from 'next/cache';
import { faqSchema } from '@/lib/schemas';

export async function getFaqs(onlyPublished = true) {
  try {
    return await prisma.faq.findMany({
      where: onlyPublished ? { published: true } : {},
      orderBy: { order: 'asc' },
    });
  } catch (error) {
    console.error('Failed to fetch faqs:', error);
    return [];
  }
}

export async function createFaq(formData: FormData) {
  const raw = {
    questionRu: formData.get('questionRu') as string,
    questionKg: formData.get('questionKg') as string,
    answerRu: formData.get('answerRu') as string,
    answerKg: formData.get('answerKg') as string,
    order: Number(formData.get('order') ?? 0),
  };

  const parsed = faqSchema.safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    await prisma.faq.create({
      data: {
        questionRu: parsed.data.questionRu,
        questionKg: parsed.data.questionKg || null,
        answerRu: parsed.data.answerRu,
        answerKg: parsed.data.answerKg || null,
        order: parsed.data.order,
      },
    });

    revalidatePath('/system/faq');
    return { success: true };
  } catch (error) {
    console.error('Failed to create faq:', error);
    return { success: false, error: 'Ошибка при создании' };
  }
}

export async function updateFaq(id: string, formData: FormData) {
  const raw = {
    questionRu: formData.get('questionRu') as string,
    questionKg: formData.get('questionKg') as string,
    answerRu: formData.get('answerRu') as string,
    answerKg: formData.get('answerKg') as string,
    order: Number(formData.get('order') ?? 0),
  };

  const parsed = faqSchema.safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  try {
    await prisma.faq.update({
      where: { id },
      data: {
        questionRu: parsed.data.questionRu,
        questionKg: parsed.data.questionKg || null,
        answerRu: parsed.data.answerRu,
        answerKg: parsed.data.answerKg || null,
        order: parsed.data.order,
      },
    });

    revalidatePath('/system/faq');
    return { success: true };
  } catch (error) {
    console.error('Failed to update faq:', error);
    return { success: false, error: 'Ошибка при обновлении' };
  }
}

export async function deleteFaq(id: string) {
  try {
    await prisma.faq.delete({ where: { id } });
    revalidatePath('/system/faq');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete faq:', error);
    return { success: false, error: 'Ошибка при удалении' };
  }
}

export async function toggleFaqPublished(id: string) {
  try {
    const item = await prisma.faq.findUnique({ where: { id }, select: { published: true } });
    if (!item) return { success: false, error: 'Не найдено' };

    await prisma.faq.update({
      where: { id },
      data: { published: !item.published },
    });

    revalidatePath('/system/faq');
    return { success: true };
  } catch (error) {
    console.error('Failed to toggle faq:', error);
    return { success: false, error: 'Ошибка' };
  }
}
