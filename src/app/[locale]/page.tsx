import dynamic from 'next/dynamic';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import { getProjects } from '@/lib/actions/projects';
import { getSettings } from '@/lib/actions/settings';
import { getServices } from '@/lib/actions/services';

const Services = dynamic(() => import('@/components/sections/Services'));
const Projects = dynamic(() => import('@/components/sections/Projects'));
import Features from '@/components/sections/Features';
import WorkSteps from '@/components/sections/WorkSteps';
import Advantages from '@/components/sections/Advantages';
const Contact = dynamic(() => import('@/components/sections/Contact'));
import Materials from '@/components/sections/Materials';

export default async function Home() {
  const [projectsData, settings, services] = await Promise.all([
    getProjects(),
    getSettings(),
    getServices()
  ]);

  return (
    <>
      <Hero settings={settings} />
      <Features settings={settings} />
      <Projects initialData={projectsData} settings={settings} />
      <Materials settings={settings} />
      <Services initialServices={services} settings={settings} />
      <About settings={settings} />
      <WorkSteps settings={settings} />
      <Advantages settings={settings} />
      <Contact settings={settings} />
    </>
  );
}
