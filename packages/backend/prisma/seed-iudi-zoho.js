const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

const IUDI_TENANT_ID = 'cmm8mflz3000spc48sc48dcud';

const ZOHO_CONFIG = {
  clientId: '1000.DPNNVMBI65J8P0WJGOMW2U07X8ZMPR',
  clientSecret: '9c181beb09ed88befc34fe847c9ec500cccda964a7',
  refreshToken: '1000.ac65218dd93c73dfd360978a75566622.151b8f61594f39447906e4613b1f68b0',
  moduleApiName: 'Contacts',
  dedupeField: 'Mobile',
  fieldMapping: {
    firstName: 'First_Name',
    lastName: 'Last_Name',
    phone: 'Mobile',
    email: 'Email',
    dni: 'DNI',
    offerInterest: 'Programa',
    modalityInterest: 'Modalidad',
    periodInterest: 'Periodo',
  },
  fixedValues: {
    Fuente_de_aspirante: 'Volt IA Chatbot',
  },
};

// zohoPicklistValue = texto exacto del picklist Zoho "Programa". Cambiá solo ese campo si Zoho difiere.
const OFFERS = [
  {
    name: 'Laboratorios de Datos e IA',
    slug: 'oferta-1',
    zohoPicklistValue: 'Laboratorios de Datos e IA',
    synonymsJson: ['laboratorios de datos e ia', 'laboratorio de datos', 'lab de datos', 'datos e ia'],
    keywordsJson: ['laboratorio', 'datos', 'ia', 'analisis'],
    description: 'Curso / laboratorio ejecutivo.',
    sortOrder: 1,
  },
  {
    name: 'Licenciatura en Administración',
    slug: 'lic-administracion',
    zohoPicklistValue: 'Licenciatura en Administración',
    synonymsJson: [
      'licenciatura en administración',
      'licenciatura en administracion',
      'lic en administración',
      'administración',
      'administracion',
      'carrera de administración',
    ],
    keywordsJson: ['administracion', 'licenciatura', 'grado', 'carrera', 'lic'],
    description: 'Carrera de grado. Value Zoho editable cuando confirmen el picklist.',
    sortOrder: 2,
  },
];

async function main() {
  console.log('🌱 Seeding IUDI Zoho integration...');

  // 1. Upsert Zoho CRM integration
  const existing = await p.integration.findFirst({
    where: { tenantId: IUDI_TENANT_ID, type: 'zoho_crm' },
  });

  if (existing) {
    await p.integration.update({
      where: { id: existing.id },
      data: {
        configEncrypted: JSON.stringify(ZOHO_CONFIG),
        status: 'active',
      },
    });
    console.log('✅ Zoho integration updated');
  } else {
    await p.integration.create({
      data: {
        tenantId: IUDI_TENANT_ID,
        type: 'zoho_crm',
        configEncrypted: JSON.stringify(ZOHO_CONFIG),
        status: 'active',
      },
    });
    console.log('✅ Zoho integration created');
  }

  // 2. Upsert test offers
  for (const offer of OFFERS) {
    await p.tenantOffer.upsert({
      where: {
        tenantId_slug: { tenantId: IUDI_TENANT_ID, slug: offer.slug },
      },
      update: {
        name: offer.name,
        zohoPicklistValue: offer.zohoPicklistValue,
        synonymsJson: offer.synonymsJson,
        keywordsJson: offer.keywordsJson,
        description: offer.description,
        sortOrder: offer.sortOrder,
        isActive: true,
      },
      create: {
        tenantId: IUDI_TENANT_ID,
        name: offer.name,
        slug: offer.slug,
        zohoPicklistValue: offer.zohoPicklistValue,
        synonymsJson: offer.synonymsJson,
        keywordsJson: offer.keywordsJson,
        description: offer.description,
        sortOrder: offer.sortOrder,
        isActive: true,
      },
    });
    console.log(`  ✅ Offer "${offer.name}" upserted`);
  }

  console.log('\n🎉 IUDI Zoho seed completed!');
  await p.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
