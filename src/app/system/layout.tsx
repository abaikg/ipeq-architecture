import '../[locale]/globals.css';
import { Montserrat } from 'next/font/google';

const montserrat = Montserrat({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '700', '900'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata = {
  title: 'IPEQ Admin | Панель управления',
  robots: 'noindex, nofollow',
};

/**
 * Root layout for the entire /system section.
 * Intentionally bare — does NOT render the sidebar.
 * The dashboard sidebar lives in `(dashboard)/layout.tsx` so that
 * `/system/login` does not inherit it.
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${montserrat.variable} font-sans`}>
      <body
        className={`antialiased min-h-screen bg-gray-50 text-gray-900 ${montserrat.className} selection:bg-blue-100 selection:text-blue-600`}
      >
        {children}
      </body>
    </html>
  );
}
