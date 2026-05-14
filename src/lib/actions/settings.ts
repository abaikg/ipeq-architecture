'use server';

import prisma from '@/lib/db/prisma';
import { revalidatePath } from 'next/cache';

const DEFAULTS = {
  // SEO
  metaTitleRu: 'IPEQ Architecture | Ландшафтный дизайн и архитектура',
  metaTitleEn: 'IPEQ Architecture | Landscape Design & Architecture',
  metaTitleKg: 'IPEQ Architecture | Ландшафттык дизайн жана архитектура',
  metaDescRu: 'Премиальное архитектурное бюро в Бишкеке. Ландшафтный дизайн, проектирование резиденций и общественных пространств.',
  metaDescEn: 'Premium architectural bureau in Bishkek. Landscape design, residential and public space planning.',
  metaDescKg: 'Бишкектеги премиум архитектуралык бюросу. Ландшафттык дизайн, резиденцияларды жана коомдук мейкиндиктерди долбоорлоо.',
  metaKeywordsRu: 'архитектура, ландшафтный дизайн, бишкек, проектирование, ipeq, ландшафт под ключ',
  metaKeywordsEn: 'architecture, landscape design, bishkek, planning, ipeq, turnkey landscape',
  metaKeywordsKg: 'архитектура, ландшафттык дизайн, бишкек, долбоорлоо, ipeq',
  ogImage: '',
  
  // Hero
  heroTitleRu: 'Благоустройство жилых домов под ключ, Запуск и снабжение отелей',
  heroTitleEn: 'Turnkey Residential Landscaping, Hotel Launch & Supply',
  heroTitleKg: 'Турак жайларды көрктөндүрүү жана отелдерди жабдуу',
  heroSubRu: 'Комплексные решения для бизнеса и частных клиентов',
  heroSubEn: 'Comprehensive solutions for business and private clients',
  heroSubKg: 'Биз шыктандыруучу мейкиндиктерди түзөбүз. Жеке резиденциялардан масштабдуу шаардык долбоорлорго чейин.',
  badgeRu: 'Premium Studio',
  badgeEn: 'Premium Studio',
  badgeKg: 'Премиум Студия',
  standardLabelRu: 'Наш стандарт',
  standardLabelEn: 'Our Standard',
  standardLabelKg: 'Биздин стандарт',
  standardTextRu: '«Превращаем ландшафт в искусство»',
  standardTextEn: '«Turning landscape into art»',
  standardTextKg: '«Ландшафтты искусствого айлантабыз»',
  projectsCount: '100+',
  
  // About
  aboutTitleRu: 'О нашей студии',
  aboutTitleEn: 'About Our Studio',
  aboutTitleKg: 'Биздин студия жөнүндө',
  aboutDescRu: 'Мы — команда профессионалов, объединенных страстью к архитектуре и ландшафтному дизайну. Наш подход основан на гармонии между природой и современными технологиями.',
  aboutDescEn: 'We are a team of professionals united by a passion for architecture and landscape design. Our approach is based on harmony between nature and modern technology.',
  aboutDescKg: 'Биз архитектурага жана ландшафттык дизайнга болгон кумарлануу менен бириккен профессионалдар командасыбыз. Биздин мамиле жаратылыш менен заманбап технологиялардын гармониясына негизделген.',
  aboutStat1Val: '50+',
  aboutStat1LblRu: 'Проектов',
  aboutStat1LblEn: 'Projects',
  aboutStat1LblKg: 'Долбоорлор',
  aboutStat2Val: '10+',
  aboutStat2LblRu: 'Лет опыта',
  aboutStat2LblEn: 'Years Experience',
  aboutStat2LblKg: 'Жылдык тажрыйба',
  aboutStat3Val: '100%',
  aboutStat3LblRu: 'Качество',
  aboutStat3LblEn: 'Quality',
  aboutStat3LblKg: 'Сапаты',
  aboutList1Ru: 'Индивидуальный подход',
  aboutList1En: 'Individual Approach',
  aboutList1Kg: 'Жеке мамиле',
  aboutList2Ru: 'Современные технологии',
  aboutList2En: 'Modern Technologies',
  aboutList2Kg: 'Заманбап технологиялар',
  aboutList3Ru: 'Гарантия на работы',
  aboutList3En: 'Work Guarantee',
  aboutList3Kg: 'Иш кепилдиги',
  
  // Services Header
  servicesTitleRu: 'Наши компетенции',
  servicesTitleEn: 'Our Competencies',
  servicesTitleKg: 'Биздин компетенциялар',
  servicesSubRu: 'Наши услуги',
  servicesSubEn: 'Our Services',
  servicesSubKg: 'Биздин кызматтар',
  servicesDescRu: 'Мы объединяем передовые технологии и экологичные подходы для создания пространств будущего.',
  servicesDescEn: 'We combine cutting-edge technology and eco-friendly approaches to create spaces of the future.',
  servicesDescKg: 'Биз келечектин мейкиндигин түзүү үчүн алдыңкы технологияларды жана экологиялык мамилени айкалыштырабыз.',
  
  // Projects Header
  projectsTitleRu: 'Portfolio',
  projectsTitleEn: 'Portfolio',
  projectsTitleKg: 'Портфолио',
  projectsSubRu: 'Проекты',
  projectsSubEn: 'Project Portfolio',
  projectsSubKg: 'Долбоорлордун портфолиосу',
  projectsDescRu: 'Ознакомьтесь с нашими лучшими работами — от благоустройства пятизвездочных отелей до создания уютных частных садов.',
  projectsDescEn: 'Explore our best works — from landscaping five-star hotels to creating cozy private gardens.',
  projectsDescKg: 'Биздин эң мыкты иштерибизди изилдеңиз — беш жылдыздуу мейманканаларды көрктөндүрүүдөн баштап, жайлуу жеке бакчаларды түзүүгө чейин.',
  
  // Features
  featuresTitleRu: 'Наши ценности',
  featuresTitleEn: 'Our Values',
  featuresTitleKg: 'Биздин баалуулуктар',
  featuresSubRu: 'Почему выбирают Ipeq',
  featuresSubEn: 'Why Choose Ipeq',
  featuresSubKg: 'Эмне үчүн Ipeqти тандашат',
  
  // Contact
  contactTitleRu: 'Контакты',
  contactTitleEn: 'Contacts',
  contactTitleKg: 'Байланыш',
  contactSubRu: 'Оставить заявку',
  contactSubEn: 'Leave a Request',
  contactSubKg: 'Өтүнмө калтыруу',
  
  // CTA
  ctaTitleRu: 'Готовы начать проект?',
  ctaTitleEn: 'Ready to Start?',
  ctaTitleKg: 'Долбоорду баштоого даярсызбы?',
  ctaSubRu: 'Давайте создадим пространство вместе',
  ctaSubEn: 'Let\'s create a space together',
  ctaSubKg: 'Келгиле, чогуу мейкиндик түзөлү',
  
  // Footer
  addressRu: 'г. Бишкек, ул. Раззакова 19',
  addressEn: '19 Razzakov St, Bishkek',
  addressKg: 'Бишкек ш., Раззаков көч. 19',
  copyrightRu: 'Все права защищены',
  copyrightEn: 'All rights reserved',
  copyrightKg: 'Бардык укуктар корголгон',
  
  // Global
  phone: '+996 (555) 000 000',
  email: 'info@ipeq.kg',
  instagram: 'ipeq_architecture',
  heroImage: '/images/hero-new.png',
  aboutImage: '/images/about-main.png',

  // Feature icons (Lucide icon name strings)
  feat1Icon: 'PenTool',
  feat2Icon: 'Award',
  feat3Icon: 'ShieldCheck',
  feat4Icon: 'HeartHandshake',
  feat5Icon: 'Star',

  // WorkSteps icons
  step1Icon: 'MessageSquare',
  step2Icon: 'Search',
  step3Icon: 'Lightbulb',
  step4Icon: 'FileCheck',
  step5Icon: 'Hammer',
  step6Icon: 'CheckCircle2',

  // Advantages icons
  adv1Icon: 'Layers',
  adv2Icon: 'Clock',
  adv3Icon: 'Compass',
  adv4Icon: 'Palette',
  adv5Icon: 'Fingerprint',

  // Material images
  mat1Image: '/images/materials/larch.png',
  mat2Image: '/images/materials/stainless.png',
  mat3Image: '/images/materials/galvanized.png',
  mat4Image: '/images/materials/rope.png',
  mat5Image: '/images/materials/hpl.png',
  mat6Image: '/images/materials/rainbow.png',

  // Footer links JSON
  footerCatalogLinksJson: '[]',
  footerAboutLinksJson: '[]',
};

export async function getSettings() {
  try {
    let settings = await prisma.siteSettings.upsert({
      where: { id: 'global' },
      update: {},
      create: {
        id: 'global',
        ...DEFAULTS
      } as any
    });

    const settingsObject = JSON.parse(JSON.stringify(settings));
    const cleanSettings = Object.fromEntries(
      Object.entries(settingsObject).filter(([_, v]) => v !== null && v !== undefined && v !== '')
    );

    const merged = { ...DEFAULTS, ...cleanSettings };
    
    return merged;
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    return DEFAULTS;
  }
}

export async function updateSettings(data: any) {
  try {
    const { id, updatedAt, ...updateData } = data;

    const cleanData = Object.fromEntries(
      Object.entries(updateData).filter(([_, v]) => v !== null)
    );

    await prisma.siteSettings.update({
      where: { id: 'global' },
      data: cleanData as any
    });

    revalidatePath('/', 'layout');
    revalidatePath('/[locale]', 'layout');
    return { success: true };
  } catch (error) {
    console.error('Failed to update settings:', error);
    return { success: false, error: 'Ошибка при сохранении настроек' };
  }
}
