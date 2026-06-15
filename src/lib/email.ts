import nodemailer from 'nodemailer';

// ─── Config ──────────────────────────────────────────────────────────────────
const EMAIL_USER = process.env.EMAIL_USER || '';
const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD || '';
const EMAIL_TO = process.env.EMAIL_TO || EMAIL_USER;

/**
 * Returns true when email sending is configured.
 */
export function isEmailConfigured(): boolean {
  return Boolean(EMAIL_USER && EMAIL_APP_PASSWORD);
}

/**
 * Creates a reusable Nodemailer transport using Gmail SMTP.
 * Uses App Password (not the account password itself).
 */
function createTransport() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_APP_PASSWORD,
    },
  });
}

// ─── Lead notification ────────────────────────────────────────────────────────

interface LeadEmailData {
  name: string;
  phone: string;
  comment?: string | null;
  createdAt?: Date;
}

/**
 * Sends an email notification about a new lead.
 * Silently returns false if email is not configured.
 */
export async function sendLeadNotification(lead: LeadEmailData): Promise<boolean> {
  if (!isEmailConfigured()) return false;

  const date = (lead.createdAt ?? new Date()).toLocaleString('ru-RU', {
    timeZone: 'Europe/Moscow',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const commentRow = lead.comment
    ? `<tr>
        <td style="padding:10px 16px;color:#6b7280;font-size:13px;white-space:nowrap;vertical-align:top">Комментарий</td>
        <td style="padding:10px 16px;color:#111827;font-size:14px">${escHtml(lead.comment)}</td>
      </tr>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="ru">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:40px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">

        <!-- Header -->
        <tr>
          <td style="background:#1a1a2e;border-radius:16px 16px 0 0;padding:28px 32px;text-align:center">
            <p style="margin:0;color:#a78bfa;font-size:11px;font-weight:800;letter-spacing:3px;text-transform:uppercase">IPEQ Architecture</p>
            <h1 style="margin:8px 0 0;color:#ffffff;font-size:22px;font-weight:700">Новая заявка с сайта</h1>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="background:#ffffff;padding:32px">
            <p style="margin:0 0 24px;color:#374151;font-size:15px">
              Получена новая заявка <strong>${date}</strong>
            </p>

            <table width="100%" cellpadding="0" cellspacing="0"
              style="border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;border-collapse:separate">
              <tr style="background:#f9fafb">
                <td style="padding:10px 16px;color:#6b7280;font-size:13px;white-space:nowrap;border-bottom:1px solid #e5e7eb">Имя</td>
                <td style="padding:10px 16px;color:#111827;font-size:14px;font-weight:600;border-bottom:1px solid #e5e7eb">${escHtml(lead.name)}</td>
              </tr>
              <tr>
                <td style="padding:10px 16px;color:#6b7280;font-size:13px;white-space:nowrap;border-bottom:1px solid #e5e7eb">Телефон</td>
                <td style="padding:10px 16px;border-bottom:1px solid #e5e7eb">
                  <a href="tel:${escHtml(lead.phone)}" style="color:#7c3aed;font-size:15px;font-weight:700;text-decoration:none">${escHtml(lead.phone)}</a>
                </td>
              </tr>
              ${commentRow}
            </table>

            <div style="margin-top:28px;text-align:center">
              <a href="https://ipeq.pro/system/leads"
                style="display:inline-block;background:#7c3aed;color:#ffffff;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;text-decoration:none;padding:14px 32px;border-radius:10px">
                Открыть в админ-панели →
              </a>
            </div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 16px 16px;padding:16px 32px;text-align:center">
            <p style="margin:0;color:#9ca3af;font-size:11px">
              Автоматическое уведомление · ipeq.pro
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text =
    `Новая заявка с сайта IPEQ (${date})\n\n` +
    `Имя: ${lead.name}\n` +
    `Телефон: ${lead.phone}\n` +
    (lead.comment ? `Комментарий: ${lead.comment}\n` : '') +
    `\nАдмин-панель: https://ipeq.pro/system/leads`;

  try {
    const transporter = createTransport();
    await transporter.sendMail({
      from: `"IPEQ Architecture" <${EMAIL_USER}>`,
      to: EMAIL_TO,
      subject: `📋 Новая заявка — ${lead.name} (${lead.phone})`,
      text,
      html,
    });
    return true;
  } catch (err) {
    console.error('[email] Failed to send lead notification:', err);
    return false;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function escHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
