import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  const p: any = prisma;

  // Clear existing data
  try {
    await p.projectImage.deleteMany({});
    await p.project.deleteMany({});
    await p.category.deleteMany({});
    await p.service.deleteMany({});
  } catch (e) {
    console.log('Clean up skipped or partially failed (likely no tables yet)');
  }
  
  // 1. Create Categories
  const categories = await Promise.all([
    p.category.create({ data: { nameRu: 'Жилой сектор', nameEn: 'Residential', nameKg: 'Турак жай сектору' } }),
    p.category.create({ data: { nameRu: 'Коммерция', nameEn: 'Commercial', nameKg: 'Коммерциялык сектор' } }),
    p.category.create({ data: { nameRu: 'Общественные пространства', nameEn: 'Public Spaces', nameKg: 'Коомдук мейкиндиктер' } }),
    p.category.create({ data: { nameRu: 'Отели и рестораны', nameEn: 'Hospitality', nameKg: 'Мейманкана жана ресторандар' } }),
  ]);

  const catMap = {
    RESIDENTIAL: categories[0].id,
    COMMERCIAL: categories[1].id,
    PUBLIC: categories[2].id,
    HOSPITALITY: categories[3].id,
  };

  // 2. Create 6 Premium Projects
  const projectsData = [
    {
      titleRu: 'Резиденция в горах Ала-Тоо',
      titleEn: 'Ala-Too Mountain Residence',
      titleKg: 'Ала-Тоо тоо резиденциясы',
      descriptionRu: 'Минималистичная вилла с панорамным остеклением и ландшафтом, интегрированным в дикую природу.',
      descriptionEn: 'Minimalist villa with panoramic glazing and landscape integrated into the wild nature.',
      descriptionKg: 'Панорамалык айнек жана жапайы жаратылышка интеграцияланган ландшафты бар минималисттик вилла.',
      cityRu: 'Бишкек',
      cityEn: 'Bishkek',
      cityKg: 'Бишкек',
      categoryId: catMap.RESIDENTIAL,
      coverImage: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
    },
    {
      titleRu: 'Бизнес-парк "Sky Garden"',
      titleEn: 'Sky Garden Business Park',
      titleKg: 'Sky Garden бизнес-паркы',
      descriptionRu: 'Инновационное офисное пространство с висячими садами и умной системой освещения фасада.',
      descriptionEn: 'Innovative office space with hanging gardens and a smart facade lighting system.',
      descriptionKg: 'Асма бакчалары жана фасадды жарыктандыруунун акылдуу системасы бар инновациялык кеңсе мейкиндиги.',
      cityRu: 'Almaty',
      cityEn: 'Almaty',
      cityKg: 'Almaty',
      categoryId: catMap.COMMERCIAL,
      coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    },
    {
      titleRu: 'Детский Эко-городок',
      titleEn: 'Eco Kids Town',
      titleKg: 'Эко балдар шаарчасы',
      descriptionRu: 'Безопасное пространство для детей с использованием натуральных материалов: дерева, песка и живых изгородей.',
      descriptionEn: 'Safe space for children using natural materials: wood, sand and hedges.',
      descriptionKg: 'Табигый материалдарды: жыгачты, кумду жана тирүү тосмолорду колдонуу менен балдар үчүн коопсуз мейкиндик.',
      cityRu: 'Бишкек',
      cityEn: 'Bishkek',
      cityKg: 'Бишкек',
      categoryId: catMap.PUBLIC,
      coverImage: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80',
    },
    {
      titleRu: 'Отель "Silk Road Heritage"',
      titleEn: 'Silk Road Heritage Hotel',
      titleKg: 'Silk Road Heritage мейманканасы',
      descriptionRu: 'Реставрация и благоустройство исторического здания с сохранением культурного кода региона.',
      descriptionEn: 'Restoration and landscaping of a historical building while preserving the cultural code of the region.',
      descriptionKg: 'Аймактын маданий кодун сактоо менен тарыхый имаратты реставрациялоо жана көрктөндүрүү.',
      cityRu: 'Самарканд',
      cityEn: 'Samarkand',
      cityKg: 'Самарканд',
      categoryId: catMap.HOSPITALITY,
      coverImage: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
    },
    {
      titleRu: 'Парк "Цифровой оазис"',
      titleEn: 'Digital Oasis Park',
      titleKg: 'Digital Oasis паркы',
      descriptionRu: 'Футуристичный парк with интерактивными инсталляциями и зонами коворкинга на открытом воздухе.',
      descriptionEn: 'Futuristic park with interactive installations and outdoor coworking areas.',
      descriptionKg: 'Интерактивдүү инсталляциялары жана ачык асмандагы коворкинг зоналары бар футуристтик парк.',
      cityRu: 'Астана',
      cityEn: 'Astana',
      cityKg: 'Астана',
      categoryId: catMap.PUBLIC,
      coverImage: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=1200&q=80',
    },
    {
      titleRu: 'Пентхаус "Light & Shadows"',
      titleEn: 'Light & Shadows Penthouse',
      titleKg: 'Light & Shadows пентхаусу',
      descriptionRu: 'Дизайн террасы пентхауса с использованием игры света, зеркальных поверхностей и японских кленов.',
      descriptionEn: 'Penthouse terrace design using the play of light, mirror surfaces and Japanese maples.',
      descriptionKg: 'Жарыктын оюнун, күзгү беттерин и жапон клендерин колдонуу менен пентхаус террасасынын дизайны.',
      cityRu: 'Бишкек',
      cityEn: 'Bishkek',
      cityKg: 'Бишкек',
      categoryId: catMap.RESIDENTIAL,
      coverImage: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
    }
  ];

  for (const data of projectsData) {
    const project = await p.project.create({ data });
    await p.projectImage.createMany({
      data: [
        { url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=60', projectId: project.id },
        { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=60', projectId: project.id },
        { url: 'https://images.unsplash.com/photo-1600607687940-497f1304041e?auto=format&fit=crop&w=800&q=60', projectId: project.id },
      ]
    });
  }

  // 3. Create Services
  const services = [
    {
      titleRu: 'Ландшафтный дизайн',
      titleEn: 'Landscape Design',
      titleKg: 'Ландшафттык дизайн',
      descRu: 'Проектирование уникальных садов и общественных пространств.',
      descEn: 'Design of unique gardens and public spaces.',
      descKg: 'Уникалдуу бакчаларды жана коомдук мейкиндиктерди долбоорлоо.',
      iconName: 'Leaf',
      order: 1
    },
    {
      titleRu: 'Спортивные объекты',
      titleEn: 'Sports Facilities',
      titleKg: 'Спорттук объектилер',
      descRu: 'Строительство площадок мирового уровня для спорта и отдыха.',
      descEn: 'Construction of world-class facilities for sports and recreation.',
      descKg: 'Спорт жана эс алуу үчүн дүйнөлүк деңгээлдеги аянтчаларды куруу.',
      iconName: 'Trophy',
      order: 2
    },
    {
      titleRu: 'Малые архитектурные формы',
      titleEn: 'Small Architectural Forms',
      titleKg: 'Чакан архитектуралык формалар',
      descRu: 'Производство и установка эксклюзивных арт-объектов и мебели.',
      descEn: 'Production and installation of exclusive art objects and furniture.',
      descKg: 'Эксклюзивдүү арт-объектилерди жана эмеректерди өндүрүү жана орнотуу.',
      iconName: 'Target',
      order: 3
    }
  ];

  for (const service of services) {
    await p.service.create({ data: service });
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
