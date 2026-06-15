'use server';

import prisma from '@/lib/db/prisma';
import { revalidatePath } from 'next/cache';
import { leadSchema } from '@/lib/schemas';
import { sendLeadNotification } from '@/lib/email';

export async function submitLead(data: { name: string; phone: string; comment?: string }) {
  const parsed = leadSchema.safeParse(data);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Некорректные данные';
    return { success: false, error: msg };
  }

  const { name, phone, comment } = parsed.data;

  try {
    // 1. Save to Database
    const lead = await prisma.lead.create({
      data: { name, phone, comment },
    });

    // 2. Send to Telegram (if configured)
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (token && chatId) {
      const message = `🔔 *Новая заявка с сайта IPEQ*\n\n` +
                      `👤 *Имя:* ${name}\n` +
                      `📞 *Телефон:* ${phone}\n` +
                      (comment ? `💬 *Комментарий:* ${comment}` : '');
      
      try {
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: 'Markdown',
          }),
        });
      } catch (tgError) {
        console.error('Telegram notification failed:', tgError);
      }
    }

    // 3. Send email notification (if configured)
    sendLeadNotification({ name, phone, comment, createdAt: lead.createdAt }).catch(
      (err) => console.error('[email] Lead notification error:', err)
    );

    revalidatePath('/system');

    return { success: true, lead };
  } catch (error) {
    console.error('Lead submission error:', error);
    return { success: false, error: 'Не удалось отправить заявку' };
  }
}
