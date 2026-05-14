const { PrismaClient } = require('@prisma/client');
(async () => {
  const p = new PrismaClient();
  try {
    const services = await p.service.count();
    const projects = await p.project.count();
    console.log('services:' + services, 'projects:' + projects);
  } catch (e) {
    console.error('ERROR', e);
  } finally {
    await p.$disconnect();
  }
})();
