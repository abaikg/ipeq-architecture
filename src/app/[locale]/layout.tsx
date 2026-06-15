import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getSettings } from '@/lib/actions/settings';
import { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '700', '900'],
  variable: '--font-sans',
  display: 'swap',
});


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await props.params;
  const { locale } = params;
  const settings = await getSettings();
  const l = (field: string) => `${field}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;

  const title = (settings as any)?.[l('metaTitle')] || 'IPEQ Architecture';
  const description = (settings as any)?.[l('metaDesc')] || '';
  const keywords = (settings as any)?.[l('metaKeywords')] || '';
  const ogImage = (settings as any)?.ogImage || '';

  return {
    title,
    description,
    keywords,
    icons: {
      icon: [
        { url: '/favicon.ico',       sizes: 'any' },
        { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      ],
      apple: [
        { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
      other: [
        { rel: 'manifest', url: '/site.webmanifest' },
      ],
    },
    openGraph: {
      title,
      description,
      images: ogImage ? [{ url: ogImage }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
    robots: {
      index: true,
      follow: true,
    }
  };
}

export default async function LocaleLayout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const params = await props.params;
  const { locale } = params;
  const { children } = props;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  const messages = await getMessages({ locale });
  const settings = await getSettings();

  return (
    <html lang={locale} className={`scroll-smooth ${montserrat.variable} font-sans`}>
      <body className={`antialiased bg-white text-primary-dark ${montserrat.className}`}>
        <NextIntlClientProvider messages={messages}>
          <Header settings={settings} />
          {children}
          <Footer settings={settings} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
