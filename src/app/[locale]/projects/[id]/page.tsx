import { getProjectById, getProjects, getNextProject } from '@/lib/actions/projects';
import { getSettings } from '@/lib/actions/settings';
import ProjectDetailClient from '@/components/ProjectDetailClient';
import { notFound } from 'next/navigation';

export default async function ProjectPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id, locale } = await params;

  const [project, allProjectsData, nextProject, settings] = await Promise.all([
    getProjectById(id),
    getProjects(1, 20),
    getNextProject(id),
    getSettings(),
  ]);

  if (!project) {
    notFound();
  }

  // Get localized category name
  const category: any = project.category;
  const categoryName = category ? (
    locale === 'en' ? category.nameEn || category.nameRu :
    locale === 'kg' ? category.nameKg || category.nameRu :
    category.nameRu
  ) : 'Landscape';

  // Cast prisma object to match component interface
  const serializedProject = {
    ...project,
    category: categoryName,
    images: project.images.map(img => ({ url: img.url }))
  };

  const serializedNext = nextProject ? {
    id: nextProject.id,
    titleRu: nextProject.titleRu,
    titleEn: nextProject.titleEn,
    titleKg: nextProject.titleKg
  } : null;

  const allProjects = allProjectsData.projects.map(p => ({
    id: p.id,
    titleRu: p.titleRu,
    titleEn: p.titleEn,
    titleKg: p.titleKg
  }));

  return (
    <ProjectDetailClient
      project={serializedProject}
      locale={locale}
      nextProject={serializedNext}
      allProjects={allProjects}
      settings={settings}
    />
  );
}
