export type ProductId =
  | 'recreator'
  | 'cards'
  | 'veteria-pro'
  | 'presupuestos'
  | 'menu'
  | 'voltaiagents'
  | 'neuralfit';

export type ProductDef = {
  id: ProductId;
  slug: string;
  label: string;
  short: string;
  href: string;
  productUrl: string;
  productCta: string;
  accent: string;
  accentSoft: string;
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  problema: { title: string; paragraphs: string[] };
  solucion: { title: string; paragraphs: string[] };
  beneficios: string[];
  funcionalidades: string[];
  casosUso: string[];
  ctaFinal: { title: string; subtitle: string; buttonLabel: string };
};

export const PRODUCTS: ProductDef[] = [
  {
    id: 'recreator',
    slug: 'recreator',
    label: 'Recreator',
    short: 'Motor de video y motion',
    href: '/productos/recreator',
    productUrl: 'https://recreator.voltaiagents.com',
    productCta: 'Entrar a Recreator',
    accent: '#c084fc',
    accentSoft: 'rgba(168, 85, 247, 0.18)',
    badge: 'Volt Recreator',
    heroTitle: 'Un motor. Dos mundos.',
    heroSubtitle:
      'Estudio interno para diseñar el sistema de motion, y aplicación cliente para cargar contenido, elegir personalidad y generar videos — ambos sobre el mismo motor.',
    problema: {
      title: 'Producir video de marca no escala a mano.',
      paragraphs: [
        'Cada pieza pide dirección, edición y consistencia visual. Sin un sistema compartido, el estudio y el cliente trabajan en lenguajes distintos y el output se vuelve lento e irregular.',
      ],
    },
    solucion: {
      title: 'Un motor de motion compartido entre estudio y cliente',
      paragraphs: [
        'Recreator separa el diseño del sistema (estudio) de la operación diaria (app cliente). Cargás contenido, elegís personalidad y generás videos sobre la misma base de motion.',
        'La UI se apoya en el sistema de diseño Volt Cards para mantener coherencia visual de punta a punta.',
      ],
    },
    beneficios: [
      'Misma calidad visual para estudio y cliente.',
      'Generación de video con personalidad configurable.',
      'Flujo claro: diseñar el sistema, operar el contenido.',
      'Base reutilizable para campañas y piezas recurrentes.',
    ],
    funcionalidades: [
      'Estudio interno de motion.',
      'App cliente para carga y generación.',
      'Personalidades de video.',
      'Motor compartido entre ambos mundos.',
    ],
    casosUso: [
      'Campañas recurrentes.',
      'Contenido de producto.',
      'Piezas para redes con look de marca.',
      'Operación de video sin rearmar el sistema cada vez.',
    ],
    ctaFinal: {
      title: 'Diseñá el sistema. Generá el video.',
      subtitle: 'Entrá al estudio o a la app cliente y probá el motor de Recreator.',
      buttonLabel: 'Abrir Recreator',
    },
  },
  {
    id: 'cards',
    slug: 'cards',
    label: 'Cards',
    short: 'Tarjetas NFC + perfil digital',
    href: '/productos/cards',
    productUrl: 'https://cards.voltaiagents.com',
    productCta: 'Ir a Volt Cards',
    accent: '#a78bfa',
    accentSoft: 'rgba(139, 92, 246, 0.16)',
    badge: 'Volt Cards',
    heroTitle: 'Tu tarjeta física. Tu perfil digital.',
    heroSubtitle:
      'Blanca o negra, con NFC y QR. Incluye Volt Cards Social Media: editá tu link-in-bio profesional desde el panel. Pagás anual, recibís la tarjeta y coordinamos por WhatsApp.',
    problema: {
      title: 'La tarjeta impresa se queda vieja en cuanto cambia un dato.',
      paragraphs: [
        'Mails, redes y links cambian; reimprimir no escala. Un PDF o un QR suelto tampoco resuelve una presencia profesional completa.',
      ],
    },
    solucion: {
      title: 'Hardware + software en una suscripción',
      paragraphs: [
        'Cada plan anual incluye la tarjeta física con NFC y QR, más acceso a Volt Cards Social Media: perfil editable con plantillas, vCard, mapa y redes.',
        'Cambás links y diseño sin reimprimir. URL propia en cards.voltaiagents.com.',
      ],
    },
    beneficios: [
      'NFC + QR en una sola tarjeta.',
      'Perfil digital editable en vivo.',
      '8 plantillas con modo claro y oscuro.',
      'Sin costo extra de plataforma en el plan anual.',
    ],
    funcionalidades: [
      'Tarjeta blanca o negra premium.',
      'Editor de perfil tipo link-in-bio.',
      'vCard universal.',
      'Panel admin para equipos y tarjetas.',
      'QR descargable PNG/SVG.',
    ],
    casosUso: [
      'Equipos comerciales.',
      'Fundadores y freelancers.',
      'Eventos y networking.',
      'Marcas que quieren un contacto premium.',
    ],
    ctaFinal: {
      title: 'Elegí tu tarjeta y activá tu perfil',
      subtitle: 'Comprá en la tienda o entrá al panel de Volt Cards.',
      buttonLabel: 'Abrir Volt Cards',
    },
  },
  {
    id: 'veteria-pro',
    slug: 'veteria-pro',
    label: 'Veteria Pro',
    short: 'Gestión de clínica veterinaria',
    href: '/productos/veteria-pro',
    productUrl: 'https://pethouse.up.railway.app',
    productCta: 'Abrir Veteria Pro',
    accent: '#8b7cf7',
    accentSoft: 'rgba(123, 97, 255, 0.18)',
    badge: 'Veteria Pro',
    heroTitle: 'El día de la clínica, hora por hora.',
    heroSubtitle:
      'Pacientes, citas con el dueño, internación y cada toma del tratamiento. Lo que sigue queda arriba. Lo que ya se hizo, queda marcado.',
    problema: {
      title: 'La clínica se pierde entre fichas, agenda e internación.',
      paragraphs: [
        'Cuando las tomas, las visitas del dueño y el stock viven en lugares distintos, el equipo pierde la hora que importa: la próxima acción abierta.',
      ],
    },
    solucion: {
      title: 'Una ficha, una agenda, una internación',
      paragraphs: [
        'Veteria Pro encadena pacientes, propietarios, citas, consultas, tratamientos y pantallas de boxes en un solo sistema.',
        'El calendario de tareas arranca en la próxima toma abierta, no a la medianoche. Completar una toma no cierra el tratamiento.',
      ],
    },
    beneficios: [
      'Agenda de citas separada de las tomas.',
      'Internación con frecuencias y series claras.',
      'Pantallas de boxes por clínica.',
      'Roles admin, médico y pasante.',
      'Stock y analítica operativa (sin inventar facturación).',
    ],
    funcionalidades: [
      'Ficha con historial y PDF.',
      'Agenda con tira de días expansible.',
      'Indicaciones y tomas del día.',
      'Calendario de internación.',
      'Inventario y métricas de ocupación.',
    ],
    casosUso: [
      'Clínicas con internación.',
      'Equipos con pasantes.',
      'Salas que confirman en el box.',
      'Operación diaria hora por hora.',
    ],
    ctaFinal: {
      title: 'De la ficha al box, sin perder la hora',
      subtitle: 'Entrá a Veteria Pro y probá la interfaz de la clínica.',
      buttonLabel: 'Ir a Veteria Pro',
    },
  },
  {
    id: 'presupuestos',
    slug: 'presupuestos',
    label: 'Presupuestos',
    short: 'Studio comercial de propuestas',
    href: '/productos/presupuestos',
    productUrl: 'https://presupuestos.voltaiagents.com',
    productCta: 'Entrar a Presupuestos',
    accent: '#93c5fd',
    accentSoft: 'rgba(96, 165, 250, 0.14)',
    badge: 'Volt Presupuestos',
    heroTitle: 'Propuestas con lenguaje editorial de documento.',
    heroSubtitle:
      'Studio comercial para construir, editar y exportar presupuestos con el mismo criterio visual del entregable final.',
    problema: {
      title: 'El presupuesto se arma en un lado y se ve distinto al salir.',
      paragraphs: [
        'Cuando la propuesta comercial no comparte lenguaje con el documento exportado, se pierde tiempo en maquetado y se diluye la marca.',
      ],
    },
    solucion: {
      title: 'Un studio que piensa como el documento',
      paragraphs: [
        'Volt Presupuestos concentra la construcción editorial de la propuesta: editar, revisar y exportar con coherencia de punta a punta.',
        'Pensado para equipos comerciales que necesitan velocidad sin resignar presentación.',
      ],
    },
    beneficios: [
      'Misma estética en pantalla y en el export.',
      'Flujo comercial más rápido.',
      'Menos retrabajo de diseño.',
      'Acceso controlado al studio.',
    ],
    funcionalidades: [
      'Construcción de propuestas.',
      'Edición editorial.',
      'Exportación alineada al documento.',
      'Acceso con autenticación.',
    ],
    casosUso: [
      'Agencias y studios.',
      'Equipos de ventas B2B.',
      'Propuestas recurrentes de servicio.',
      'Documentos comerciales de marca.',
    ],
    ctaFinal: {
      title: 'Entrá al studio comercial',
      subtitle: 'Construí la próxima propuesta con el lenguaje del documento.',
      buttonLabel: 'Abrir Presupuestos',
    },
  },
  {
    id: 'menu',
    slug: 'menu',
    label: 'Menú digital',
    short: 'Carta digital para locales',
    href: '/productos/menu',
    productUrl: 'https://menu.voltaiagents.com',
    productCta: 'Abrir Menú digital',
    accent: '#f4f4f5',
    accentSoft: 'rgba(255, 255, 255, 0.1)',
    badge: 'Volt Menú digital',
    heroTitle: 'Administrá tu carta desde un solo lugar.',
    heroSubtitle:
      'Plataforma minimalista para gestionar el menú digital del local: una cuenta para operar la carta y la plataforma.',
    problema: {
      title: 'La carta impresa y los PDF se desactualizan al instante.',
      paragraphs: [
        'Cambios de precio, platos del día y disponibles deberían reflejarse al momento. Sin un menú digital centralizado, el salón y el celular del cliente no hablan el mismo idioma.',
      ],
    },
    solucion: {
      title: 'Menú digital limpio, operable por el local',
      paragraphs: [
        'Volt Menú digital concentra la administración de la carta en una experiencia clara: ingresás, actualizás y publicás sin ruido visual.',
        'Diseñado para que el equipo del local gestione la plataforma con la misma cuenta.',
      ],
    },
    beneficios: [
      'Carta siempre actualizada.',
      'Interfaz mínima, sin distracciones.',
      'Misma cuenta para carta y plataforma.',
      'Ideal para locales que iteran el menú seguido.',
    ],
    funcionalidades: [
      'Administración de carta digital.',
      'Acceso unificado local / plataforma.',
      'Experiencia mobile-first para el comensal.',
      'Operación diaria simple.',
    ],
    casosUso: [
      'Restaurantes y bares.',
      'Cafeterías.',
      'Locales con carta estacional.',
      'Cadenas que unifican menú digital.',
    ],
    ctaFinal: {
      title: 'Poné la carta al día',
      subtitle: 'Entrá a Volt Menú digital y administrá tu carta.',
      buttonLabel: 'Ir a Menú digital',
    },
  },
  {
    id: 'voltaiagents',
    slug: 'voltaiagents',
    label: 'Volt AI Agents',
    short: 'Agentes IA para WhatsApp',
    href: '/productos/voltaiagents',
    productUrl: 'https://voltaiagents.com/login',
    productCta: 'Acceder a la plataforma',
    accent: '#a78bfa',
    accentSoft: 'rgba(124, 58, 237, 0.2)',
    badge: 'Volt AI Agents',
    heroTitle: 'Automatizá atención, ventas y procesos con IA.',
    heroSubtitle:
      'Plataforma de agentes inteligentes para WhatsApp y canales Meta: respondé al instante, capturá leads y sincronizá con tu operación.',
    problema: {
      title: 'Las consultas llegan más rápido de lo que el equipo puede responder.',
      paragraphs: [
        'Sin un agente entrenado para tu negocio, se pierden oportunidades, se repiten respuestas y los datos quedan dispersos entre chats.',
      ],
    },
    solucion: {
      title: 'Agentes Volt sobre Intelligent Energy',
      paragraphs: [
        'Volt AI Agents combina chatbot entrenado, integraciones oficiales y flujos de captura (turnos, leads, CRM) en una sola plataforma.',
        'Es el núcleo del ecosistema Volt: la misma energía que potencia las soluciones de marketing y el panel operativo.',
      ],
    },
    beneficios: [
      'Atención 24/7 en WhatsApp.',
      'Captura estructurada de leads.',
      'Integraciones Meta y CRM.',
      'Panel para operar conversaciones.',
    ],
    funcionalidades: [
      'Chatbot inteligente por tenant.',
      'Integraciones WhatsApp / Instagram / Facebook.',
      'Automatización de turnos y casos.',
      'Sincronización con CRM (Zoho y más).',
    ],
    casosUso: [
      'Educación y admisiones.',
      'Clínicas y agendas.',
      'Comercio y presupuestos.',
      'Equipos comerciales multi-canal.',
    ],
    ctaFinal: {
      title: 'Entrá a la plataforma Volt',
      subtitle: 'Accedé al panel o agendá una demo para tu operación.',
      buttonLabel: 'Acceder',
    },
  },
  {
    id: 'neuralfit',
    slug: 'neuralfit',
    label: 'NeuralFit',
    short: 'Gestión de gimnasios',
    href: '/productos/neuralfit',
    productUrl: 'https://www.neuralfit.co',
    productCta: 'Ir a NeuralFit',
    accent: '#b8ff3d',
    accentSoft: 'rgba(168, 255, 51, 0.14)',
    badge: 'NeuralFit',
    heroTitle: 'Entrená mejor. Progresá más.',
    heroSubtitle:
      'Membresías digitales, rutinas personalizadas de tus profesores, seguimiento de progreso y beneficios exclusivos. Todo en una sola app.',
    problema: {
      title: 'El gimnasio y el socio no comparten la misma app.',
      paragraphs: [
        'Membresías en un lado, rutinas en otro, progreso en ningún lado. Sin una experiencia unificada, el socio se desengancha y el gimnasio pierde control.',
      ],
    },
    solucion: {
      title: 'Tu gimnasio en el bolsillo',
      paragraphs: [
        'NeuralFit concentra membresías digitales, rutinas asignadas por profesores, timer de entrenamiento, videos y estadísticas de progreso.',
        'El socio elige gimnasio, activa membresía y entrena con seguimiento visible — en iOS y Android.',
      ],
    },
    beneficios: [
      'Membresías 100% digitales.',
      'Rutinas personalizadas por profesor.',
      'Timer, videos y registro de series.',
      'Estadísticas, calorías y calendario.',
      'Beneficios exclusivos de comunidad.',
    ],
    funcionalidades: [
      'App socio (iOS / Android).',
      'Gestión de gimnasios asociados.',
      'Motor de entrenamiento guiado.',
      'Apto médico digital.',
      'Logros y progreso.',
    ],
    casosUso: [
      'Gimnasios independientes.',
      'Cadenas con múltiples sedes.',
      'Profesores que asignan rutinas.',
      'Socios que quieren progreso medible.',
    ],
    ctaFinal: {
      title: 'Tu mejor versión te espera',
      subtitle: 'Creá cuenta o explorá NeuralFit en neuralfit.co.',
      buttonLabel: 'Abrir NeuralFit',
    },
  },
];

/** Links del nav: van directo a la landing de cada producto. */
export const PRODUCT_LINKS = PRODUCTS.map((p) => ({
  label: p.label,
  short: p.short,
  productUrl: p.productUrl,
}));

export function getProductBySlug(slug: string): ProductDef | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
