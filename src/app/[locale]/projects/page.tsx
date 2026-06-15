import { getProjects } from '@/lib/actions/projects';
import { getCategories } from '@/lib/actions/categories';
import { getSettings } from '@/lib/actions/settings';
import AllProjectsClient from '@/components/sections/AllProjectsClient';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const settings = await getSettings();
  const l = (f: string) => `${f}${locale.charAt(0).toUpperCase() + locale.slice(1)}`;
  return {
    title: `${(settings as any)?.[l('metaTitle')] || 'IPEQ Architecture'} — Проекты`,
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const [{ projects, total, totalPages }, categories, settings] = await Promise.all([
    getProjects(1, 12),
    getCategories(),
    getSettings(),
  ]);

  return (
    <AllProjectsClient
      initialProjects={projects}
      initialTotal={total}
      initialTotalPages={totalPages}
      categories={categories}
      settings={settings}
      locale={locale}
    />
  );
}
