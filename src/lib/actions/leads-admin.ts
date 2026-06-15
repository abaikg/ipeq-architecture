'use server';

import prisma from '@/lib/db/prisma';
import { revalidatePath } from 'next/cache';

export type LeadStatus = 'NEW' | 'CONTACTED' | 'CLOSED';

export async function getLeads(page = 1, limit = 20, status?: LeadStatus) {
  const skip = (page - 1) * limit;
  const where = status ? { status } : {};

  try {
    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.lead.count({ where }),
    ]);

    return { leads, total, totalPages: Math.ceil(total / limit) };
  } catch (error) {
    console.error('Failed to fetch leads:', error);
    return { leads: [], total: 0, totalPages: 0 };
  }
}

export async function getLeadsCount(status?: LeadStatus) {
  try {
    const where = status ? { status } : {};
    return await prisma.lead.count({ where });
  } catch {
    return 0;
  }
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  if (!['NEW', 'CONTACTED', 'CLOSED'].includes(status)) {
    return { success: false, error: 'Недопустимый статус' };
  }

  try {
    await prisma.lead.update({ where: { id }, data: { status } });
    revalidatePath('/system/leads');
    revalidatePath('/system');
    return { success: true };
  } catch (error) {
    console.error('Failed to update lead status:', error);
    return { success: false, error: 'Ошибка при обновлении статуса' };
  }
}

export async function deleteLead(id: string) {
  try {
    await prisma.lead.delete({ where: { id } });
    revalidatePath('/system/leads');
    revalidatePath('/system');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete lead:', error);
    return { success: false, error: 'Ошибка при удалении заявки' };
  }
}
