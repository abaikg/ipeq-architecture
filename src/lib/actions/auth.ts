'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { signToken, SESSION_COOKIE, getAdminCredentials } from '@/lib/auth';

const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export async function loginAction(
  _prevState: { error?: string } | null,
  formData: FormData
): Promise<{ error: string }> {
  const email = (formData.get('email') as string | null)?.trim() ?? '';
  const password = (formData.get('password') as string | null) ?? '';

  const { email: adminEmail, passwordHash } = getAdminCredentials();

  if (!adminEmail || !passwordHash) {
    return { error: 'Администратор не настроен. Проверьте переменные окружения.' };
  }

  if (email.toLowerCase() !== adminEmail.toLowerCase()) {
    return { error: 'Неверный email или пароль.' };
  }

  const valid = await bcrypt.compare(password, passwordHash);
  if (!valid) {
    return { error: 'Неверный email или пароль.' };
  }

  const token = await signToken({ email, role: 'admin' });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  });

  redirect('/system');
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect('/system/login');
}
