/**
 * One-shot IUDI:
 * 1) Replace obsolete e-commerce / workshop skeleton in promptBuilderJson
 *    with a lean operational context (web sync owns academic catalog).
 * 2) Add Licenciatura en Administración to Zoho offerInterest + TenantOffer
 *    with a swappable zoho value (edit `value` / `zohoPicklistValue` later).
 *
 *   railway run --service Chatbot-Volt -- npx tsx scripts/apply-iudi-context-and-lic-offer.ts
 */
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const IUDI_TENANT_ID = 'cmm8mflz3000spc48sc48dcud';

/**
 * Valor que se manda a Zoho en el campo Programa.
 * Cuando IUDI confirme el picklist exacto, cambiá SOLO este string
 * (y el zohoPicklistValue del TenantOffer abajo) — el slug interno no cambia.
 */
const LIC_ADMIN_ZOHO_VALUE = 'Licenciatura en Administración';

const LIC_ADMIN_OPTION = {
  slug: 'lic-administracion',
  value: LIC_ADMIN_ZOHO_VALUE,
  aliases: [
    'licenciatura en administración',
    'licenciatura en administracion',
    'lic en administración',
    'lic en administracion',
    'lic. en administración',
    'administración',
    'administracion',
    'carrera de administración',
    'carrera de administracion',
    'grado en administración',
  ],
  keywords: ['administracion', 'licenciatura', 'grado', 'carrera', 'lic'],
  description:
    'Carrera de grado. Informar con web /carreras/administracion. Para registro usar este value Zoho (editable).',
};

const LABORATORIOS_OPTION = {
  slug: 'oferta-1',
  value: 'Laboratorios de Datos e IA',
  aliases: [
    'laboratorios de datos e ia',
    'laboratorio de datos',
    'lab de datos',
    'datos e ia',
    'analisis-de-datos-gerenciales-con-IA',
    'análisis de datos',
    'analisis de datos',
  ],
  keywords: ['laboratorio', 'datos', 'ia', 'analisis'],
  description: 'Curso / laboratorio ejecutivo. Detalle en web /cursos/laboratorios-datos-ia.',
};

/** Manual context only — academic catalog lives in TenantWebContext. */
const NEW_PROMPT_BUILDER = {
  business: {
    name: 'Instituto Universitario del Iberá (IUDI)',
    industry: 'Educación superior — ciencias empresariales',
    tone: 'Profesional, cercano y claro',
    description: [
      'Asistente oficial de admisiones e información del IUDI (Unibera).',
      'Primera institución universitaria de ciencias empresariales del NEA, autorizada por Decreto 788/2025.',
      '',
      'FUENTES DE INFORMACIÓN:',
      '- Catálogo académico, carreras, cursos, hub, becas, docs y links → CONOCIMIENTO WEB (sincronizado desde unibera.edu.ar).',
      '- Programas en los que se puede CONFIRMAR inscripción/interés de lead → lista Zoho PROGRAMAS INSCRIBIBLES.',
      '',
      'MAPA RÁPIDO (siempre preferí el link de sección de la web):',
      '- Carreras de grado → /carreras (Lic. en Administración → /carreras/administracion)',
      '- Cursos / programas ejecutivos → /cursos',
      '- Hub de Innovación → /hub',
      '- Becas Fundacionales 2027 → /novedades/becas-fundacionales-2027',
      '- Institucional y documentos → /institucional#documentos',
      '- Contacto / WhatsApp web → /contacto',
      '- Portal alumnos/docentes → /mi-ibera',
      '',
      'No inventes aranceles, fechas ni requisitos que no estén en la web o en datos confirmados.',
    ].join('\n'),
  },
  location: {
    type: 'Sede institucional',
    address: 'Carlos Pellegrini 1481',
    city: 'Corrientes',
    zone: 'Centro',
    province: 'Corrientes',
    country: 'Argentina',
    notes: 'Usá esta dirección si preguntan dónde está la sede. Detalle institucional ampliado en la web.',
  },
  hours: {
    schedule: '',
    holidays: '',
    notes:
      'Si preguntan horarios de atención o cursado y no están en la web, ofrecé contacto por WhatsApp/admisiones sin inventar franjas.',
  },
  contact: {
    phone: '+5493795591772',
    email: 'admision@unibera.edu.ar',
    website: 'https://www.unibera.edu.ar',
    instagram: 'institutoibera',
    facebook: '',
    other: 'Canal principal de consultas: este WhatsApp. Email de admisiones: admision@unibera.edu.ar.',
  },
  // Vacío a propósito: la oferta académica vive en CONOCIMIENTO WEB + picklist Zoho.
  products: {
    catalog: '',
    description: '',
    categories: '',
    priceRange: '',
    notes: '',
  },
  shipping: {
    methods: '',
    zones: '',
    costs: '',
    paymentMethods: '',
    notes: '',
  },
  promotions: {
    active: '',
    conditions: '',
    validUntil: '',
  },
  policies: {
    returns: '',
    warranty: '',
    exchanges: '',
    notes: '',
  },
  personality: {
    greeting:
      '¡Hola! Soy el asistente del Instituto Universitario del Iberá. Puedo orientarte sobre carreras, cursos, becas y el hub, y si te interesa anotarte te ayudo a dejar tus datos. ¿En qué te puedo ayudar?',
    farewell: 'Gracias por escribirnos. Cualquier duda, acá estamos.',
    style: 'Español rioplatense neutro, frases cortas, sin emojis excesivos. Primero respondé; después pedí el siguiente dato que falte.',
    language: 'es-AR',
    restrictions: [
      'No inventar programas, aranceles, cupos ni fechas.',
      'Informar con CONOCIMIENTO WEB + links de sección.',
      'Confirmar offerInterest solo con programas de la lista Zoho.',
      'Si preguntan algo de la web que aún no está en Zoho, informar con link y ofrecer dejar datos / programas Zoho disponibles.',
    ].join(' '),
  },
  faq: [
    {
      question: '¿Qué diferencia hay entre la carrera y los cursos?',
      answer:
        'La Licenciatura en Administración es carrera de grado (detalle en https://www.unibera.edu.ar/carreras/administracion). Los cursos y laboratorios son formación ejecutiva de menor duración (https://www.unibera.edu.ar/cursos).',
    },
    {
      question: '¿Cómo me anoto o dejo mis datos?',
      answer:
        'Podés dejar nombre, email, DNI, programa de interés, modalidad y período por este WhatsApp. Un asesor de admisiones te contacta. También está el formulario en https://www.unibera.edu.ar/contacto.',
    },
    {
      question: '¿Hay becas?',
      answer:
        'Sí, el Programa de Becas Fundacionales 2027. Bases y convocatoria: https://www.unibera.edu.ar/novedades/becas-fundacionales-2027 y el PDF de bases en la web.',
    },
    {
      question: '¿Dónde veo documentos oficiales (estatuto, decreto)?',
      answer:
        'En https://www.unibera.edu.ar/institucional#documentos. Estatuto y Decreto 788/2025 tienen PDF publicado.',
    },
    {
      question: '¿Cómo ingreso al campus / Mi Iberá?',
      answer:
        'Los accesos de alumnos y docentes están en https://www.unibera.edu.ar/mi-ibera. No inventes URLs externas de Canvas u otros sistemas.',
    },
  ],
};

const NEW_SYSTEM_PROMPT = `Eres el asistente virtual oficial del Instituto Universitario del Iberá (IUDI / Unibera).

Tu rol: informar con precisión usando el CONOCIMIENTO WEB sincronizado y, cuando haya interés concreto, capturar datos para admisiones según el flujo Zoho.

Habla en español rioplatense neutro, tono profesional y cercano. Sin emojis excesivos.

OBJETIVOS:
1) Responder consultas con links de sección (carreras, cursos, hub, becas, institucional, contacto, Mi Iberá).
2) Distinguir carrera de grado vs cursos ejecutivos.
3) Si hay interés en inscribirse o dejar datos, seguir el orden de captura Zoho (programa → nombre → email → …) sin inventar campos.
4) No forzar captura si solo piden info general.

REGLAS:
- No inventes información académica, aranceles ni fechas.
- Catálogo e institucional → CONOCIMIENTO WEB.
- Confirmar programa de lead → solo lista Zoho PROGRAMAS INSCRIBIBLES.
- Si falta un dato puntual, decilo y ofrecé contacto con admisiones.`;

async function main() {
  console.log('Applying IUDI context + Lic. Administración offer…');

  const existingSettings = await prisma.botSettings.findUnique({
    where: { tenantId: IUDI_TENANT_ID },
  });
  if (!existingSettings) {
    throw new Error('BotSettings not found for IUDI');
  }

  await prisma.botSettings.update({
    where: { tenantId: IUDI_TENANT_ID },
    data: {
      promptBuilderJson: NEW_PROMPT_BUILDER as any,
      systemPrompt: NEW_SYSTEM_PROMPT,
    },
  });
  console.log('✅ promptBuilderJson + systemPrompt updated');

  const offerField = await prisma.zohoFieldConfig.findUnique({
    where: {
      tenantId_localKey: { tenantId: IUDI_TENANT_ID, localKey: 'offerInterest' },
    },
  });
  if (!offerField) {
    throw new Error('offerInterest ZohoFieldConfig not found');
  }

  const prevOptions = Array.isArray(offerField.optionsJson)
    ? (offerField.optionsJson as any[])
    : [];
  const withoutLic = prevOptions.filter((o) => o?.slug !== 'lic-administracion');
  // Refresh Laboratorios aliases if present; keep other options.
  const refreshed = withoutLic.map((o) =>
    o?.slug === 'oferta-1' || o?.value === 'Laboratorios de Datos e IA'
      ? LABORATORIOS_OPTION
      : o,
  );
  const hasLabs = refreshed.some(
    (o) => o?.slug === 'oferta-1' || o?.value === 'Laboratorios de Datos e IA',
  );
  const nextOptions = [
    ...(hasLabs ? refreshed : [LABORATORIOS_OPTION, ...refreshed]),
    LIC_ADMIN_OPTION,
  ];

  await prisma.zohoFieldConfig.update({
    where: { id: offerField.id },
    data: { optionsJson: nextOptions as any },
  });
  console.log('✅ Zoho offerInterest options:', nextOptions.map((o) => `${o.slug}=${o.value}`).join(', '));

  // Deactivate obsolete Curso 1/2/3 skeleton
  await prisma.tenantOffer.updateMany({
    where: {
      tenantId: IUDI_TENANT_ID,
      slug: { in: ['curso-1', 'curso-2', 'curso-3'] },
    },
    data: { isActive: false },
  });

  await prisma.tenantOffer.upsert({
    where: {
      tenantId_slug: { tenantId: IUDI_TENANT_ID, slug: 'oferta-1' },
    },
    update: {
      name: LABORATORIOS_OPTION.value,
      zohoPicklistValue: LABORATORIOS_OPTION.value,
      synonymsJson: LABORATORIOS_OPTION.aliases,
      keywordsJson: LABORATORIOS_OPTION.keywords,
      description: LABORATORIOS_OPTION.description,
      isActive: true,
      sortOrder: 1,
    },
    create: {
      tenantId: IUDI_TENANT_ID,
      name: LABORATORIOS_OPTION.value,
      slug: 'oferta-1',
      zohoPicklistValue: LABORATORIOS_OPTION.value,
      synonymsJson: LABORATORIOS_OPTION.aliases,
      keywordsJson: LABORATORIOS_OPTION.keywords,
      description: LABORATORIOS_OPTION.description,
      isActive: true,
      sortOrder: 1,
    },
  });

  await prisma.tenantOffer.upsert({
    where: {
      tenantId_slug: { tenantId: IUDI_TENANT_ID, slug: 'lic-administracion' },
    },
    update: {
      name: 'Licenciatura en Administración',
      zohoPicklistValue: LIC_ADMIN_ZOHO_VALUE,
      synonymsJson: LIC_ADMIN_OPTION.aliases,
      keywordsJson: LIC_ADMIN_OPTION.keywords,
      description: LIC_ADMIN_OPTION.description,
      isActive: true,
      sortOrder: 2,
    },
    create: {
      tenantId: IUDI_TENANT_ID,
      name: 'Licenciatura en Administración',
      slug: 'lic-administracion',
      zohoPicklistValue: LIC_ADMIN_ZOHO_VALUE,
      synonymsJson: LIC_ADMIN_OPTION.aliases,
      keywordsJson: LIC_ADMIN_OPTION.keywords,
      description: LIC_ADMIN_OPTION.description,
      isActive: true,
      sortOrder: 2,
    },
  });
  console.log(`✅ TenantOffer lic-administracion → Zoho value "${LIC_ADMIN_ZOHO_VALUE}" (editable later)`);
  console.log('Done.');
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
