import axios from 'axios';
import { createHash } from 'crypto';
import https from 'https';

/** Agente TLS permisivo: algunos entornos Windows fallan el verify de Cloudflare. */
const tlsAgent = new https.Agent({ rejectUnauthorized: false });

export type WhitelistEntry = {
  path: string;
  label: string;
  role?: string;
};

export type ScrapedPage = {
  path: string;
  label: string;
  url: string;
  title: string;
  text: string;
  pdfLinks: Array<{ href: string; label: string }>;
  internalLinks: string[];
  ok: boolean;
  error?: string;
  contentHash: string;
};

export type ScrapeResult = {
  pages: ScrapedPage[];
  markdown: string;
  catalog: {
    baseUrl: string;
    syncedAt: string;
    pages: Array<{ path: string; label: string; url: string; title: string; ok: boolean }>;
    pdfs: Array<{ href: string; label: string; fromPath: string }>;
    sections: Array<{ label: string; url: string }>;
  };
  contentHash: string;
  pagesFetched: number;
  pagesOk: number;
  pagesFailed: number;
  pdfsFound: number;
  pageDetails: Array<{
    path: string;
    label: string;
    ok: boolean;
    error?: string;
    textLength: number;
    pdfCount: number;
    changed?: boolean;
  }>;
};

export const DEFAULT_UNIBERA_BASE = 'https://www.unibera.edu.ar';

export const DEFAULT_UNIBERA_WHITELIST: WhitelistEntry[] = [
  { path: '/', label: 'Home', role: 'identidad' },
  { path: '/institucional', label: 'Institucional', role: 'institucional' },
  { path: '/carreras', label: 'Carreras', role: 'grado' },
  { path: '/carreras/administracion', label: 'Lic. en Administración', role: 'carrera' },
  { path: '/hub', label: 'Hub de Innovación', role: 'hub' },
  { path: '/cursos', label: 'Cursos', role: 'cursos' },
  { path: '/cursos/analisis-datos-decisiones-gerenciales', label: 'Gestión Basada en Datos', role: 'curso' },
  { path: '/cursos/laboratorios-datos-ia', label: 'Laboratorios de Datos e IA', role: 'curso' },
  { path: '/vinculacion', label: 'Vinculación', role: 'vinculacion' },
  { path: '/novedades', label: 'Novedades', role: 'novedades' },
  { path: '/novedades/becas-fundacionales-2027', label: 'Becas Fundacionales 2027', role: 'beca' },
  { path: '/novedades/presentacion-hub-innovacion', label: 'Presentación Hub', role: 'novedad' },
  { path: '/novedades/curso-analisis-datos-inscripcion', label: 'Inscripción Análisis de Datos', role: 'novedad' },
  { path: '/novedades/decreto-788-autorizacion-iudi', label: 'Decreto 788/2025', role: 'novedad' },
  { path: '/contacto', label: 'Contacto', role: 'contacto' },
  { path: '/mi-ibera', label: 'Mi Iberá', role: 'portal' },
];

/** Links canónicos de documentos (siempre incluir en el contexto) */
export const KNOWN_DOCUMENTS = [
  {
    label: 'Documentos institucionales (sección)',
    url: 'https://www.unibera.edu.ar/institucional#documentos',
  },
  {
    label: 'Estatuto (PDF)',
    url: 'https://www.unibera.edu.ar/docs/estatuto.pdf',
  },
  {
    label: 'Decreto 788/2025 (PDF)',
    url: 'https://www.unibera.edu.ar/docs/decreto-788-2025.pdf',
  },
  {
    label: 'Bases Becas Fundacionales 2027 (PDF)',
    url: 'https://www.unibera.edu.ar/docs/bases-becas-fundacionales-2027.pdf',
  },
  {
    label: 'Programa de Becas Fundacionales 2027',
    url: 'https://www.unibera.edu.ar/novedades/becas-fundacionales-2027',
  },
];

const SECTION_ANCHORS = [
  { label: 'Presentación', url: 'https://www.unibera.edu.ar/institucional#presentacion' },
  { label: 'Historia', url: 'https://www.unibera.edu.ar/institucional#historia' },
  { label: 'Autoridades', url: 'https://www.unibera.edu.ar/institucional#autoridades' },
  { label: 'Secretarías', url: 'https://www.unibera.edu.ar/institucional#secretarias' },
  { label: 'Documentos', url: 'https://www.unibera.edu.ar/institucional#documentos' },
  { label: 'Cursos disponibles', url: 'https://www.unibera.edu.ar/cursos#cursos-disponibles' },
  { label: 'Trabajá con nosotros', url: 'https://www.unibera.edu.ar/contacto#trabaja' },
  { label: 'Mi Iberá (accesos alumnos/docentes)', url: 'https://www.unibera.edu.ar/mi-ibera' },
];

function normalizeBase(base: string): string {
  return base.replace(/\/+$/, '');
}

function joinUrl(base: string, path: string): string {
  if (path.startsWith('http')) return path;
  const b = normalizeBase(base);
  if (!path || path === '/') return `${b}/`;
  return `${b}${path.startsWith('/') ? path : `/${path}`}`;
}

function sha256(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function stripHtmlToText(html: string): string {
  let s = html;
  s = s.replace(/<script[\s\S]*?<\/script>/gi, ' ');
  s = s.replace(/<style[\s\S]*?<\/style>/gi, ' ');
  s = s.replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');
  s = s.replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/<(nav|footer|header)[\s\S]*?<\/\1>/gi, ' ');
  s = s.replace(/<\/(p|div|section|article|h[1-6]|li|tr|br|hr)[^>]*>/gi, '\n');
  s = s.replace(/<li[^>]*>/gi, '- ');
  s = s.replace(/<[^>]+>/g, ' ');
  s = decodeEntities(s);
  s = s.replace(/[ \t]+\n/g, '\n');
  s = s.replace(/\n{3,}/g, '\n\n');
  s = s.replace(/[ \t]{2,}/g, ' ');
  return s.trim();
}

function extractTitle(html: string): string {
  const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (!m) return '';
  return decodeEntities(m[1].trim()).replace(/\s*[|—-]\s*Iberá.*$/i, '').trim();
}

function extractPdfLinks(html: string, base: string): Array<{ href: string; label: string }> {
  const out: Array<{ href: string; label: string }> = [];
  const seen = new Set<string>();
  const re = /<a\b[^>]*href=["']([^"']+\.pdf[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const raw = m[1].trim();
    const href = raw.startsWith('http') ? raw : joinUrl(base, raw);
    if (seen.has(href)) continue;
    seen.add(href);
    const label = decodeEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) || href.split('/').pop() || 'PDF';
    out.push({ href, label });
  }
  // Also catch bare /docs/*.pdf in href without wrapping text patterns above
  const re2 = /href=["']([^"']*\/docs\/[^"']+\.pdf[^"']*)["']/gi;
  while ((m = re2.exec(html))) {
    const raw = m[1].trim();
    const href = raw.startsWith('http') ? raw : joinUrl(base, raw);
    if (seen.has(href)) continue;
    seen.add(href);
    out.push({ href, label: href.split('/').pop() || 'PDF' });
  }
  return out;
}

function extractInternalLinks(html: string): string[] {
  const out = new Set<string>();
  const re = /href=["'](\/[^"'#?]*)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const p = m[1];
    if (/_next|favicon|images|\.(css|js|svg|png|jpg|jpeg|webp|ico)$/i.test(p)) continue;
    out.add(p === '' ? '/' : p);
  }
  return [...out];
}

async function fetchHtml(url: string): Promise<string> {
  const res = await axios.get(url, {
    timeout: 25000,
    maxRedirects: 5,
    httpsAgent: tlsAgent,
    headers: {
      'User-Agent': 'VoltChatBot-WebSync/1.0 (+https://volt; educational context sync)',
      Accept: 'text/html,application/xhtml+xml',
    },
    validateStatus: (s) => s >= 200 && s < 400,
  });
  return typeof res.data === 'string' ? res.data : String(res.data);
}

export class UniberaWebScraperService {
  static async scrape(opts: {
    baseUrl?: string;
    whitelist?: WhitelistEntry[];
  }): Promise<ScrapeResult> {
    const baseUrl = normalizeBase(opts.baseUrl || DEFAULT_UNIBERA_BASE);
    const whitelist = opts.whitelist?.length ? opts.whitelist : DEFAULT_UNIBERA_WHITELIST;

    const pages: ScrapedPage[] = [];
    for (const entry of whitelist) {
      const url = joinUrl(baseUrl, entry.path);
      try {
        const html = await fetchHtml(url);
        const title = extractTitle(html) || entry.label;
        const text = stripHtmlToText(html);
        // Cap per-page text to keep prompt size reasonable
        const clipped = text.length > 6000 ? `${text.slice(0, 6000)}\n…` : text;
        const pdfLinks = extractPdfLinks(html, baseUrl);
        const internalLinks = extractInternalLinks(html);
        const contentHash = sha256(`${url}\n${clipped}\n${pdfLinks.map((p) => p.href).join('|')}`);
        pages.push({
          path: entry.path,
          label: entry.label,
          url,
          title,
          text: clipped,
          pdfLinks,
          internalLinks,
          ok: true,
          contentHash,
        });
      } catch (err: any) {
        pages.push({
          path: entry.path,
          label: entry.label,
          url,
          title: entry.label,
          text: '',
          pdfLinks: [],
          internalLinks: [],
          ok: false,
          error: (err?.message || String(err)).slice(0, 300),
          contentHash: sha256(`fail:${url}`),
        });
      }
    }

    const pdfMap = new Map<string, { href: string; label: string; fromPath: string }>();
    for (const p of pages) {
      for (const pdf of p.pdfLinks) {
        if (!pdfMap.has(pdf.href)) {
          pdfMap.set(pdf.href, { href: pdf.href, label: pdf.label, fromPath: p.path });
        }
      }
    }
    for (const doc of KNOWN_DOCUMENTS) {
      if (doc.url.endsWith('.pdf') && !pdfMap.has(doc.url)) {
        pdfMap.set(doc.url, { href: doc.url, label: doc.label, fromPath: '/institucional' });
      }
    }

    const markdown = this.buildMarkdown(baseUrl, pages, [...pdfMap.values()]);
    const contentHash = sha256(markdown);

    const catalog = {
      baseUrl,
      syncedAt: new Date().toISOString(),
      pages: pages.map((p) => ({
        path: p.path,
        label: p.label,
        url: p.url,
        title: p.title,
        ok: p.ok,
      })),
      pdfs: [...pdfMap.values()],
      sections: [
        ...SECTION_ANCHORS,
        ...KNOWN_DOCUMENTS.filter((d) => !d.url.endsWith('.pdf')),
      ],
    };

    return {
      pages,
      markdown,
      catalog,
      contentHash,
      pagesFetched: pages.length,
      pagesOk: pages.filter((p) => p.ok).length,
      pagesFailed: pages.filter((p) => !p.ok).length,
      pdfsFound: pdfMap.size,
      pageDetails: pages.map((p) => ({
        path: p.path,
        label: p.label,
        ok: p.ok,
        error: p.error,
        textLength: p.text.length,
        pdfCount: p.pdfLinks.length,
      })),
    };
  }

  private static buildMarkdown(
    baseUrl: string,
    pages: ScrapedPage[],
    pdfs: Array<{ href: string; label: string; fromPath: string }>,
  ): string {
    const lines: string[] = [];
    lines.push(`# Conocimiento web — Instituto Universitario del Iberá`);
    lines.push(`Fuente: ${baseUrl}`);
    lines.push('');
    lines.push(`## Reglas de uso de links`);
    lines.push(`- Ante consultas sobre estatuto, decreto, reglamentos, calendario o documentos oficiales: linkear la sección https://www.unibera.edu.ar/institucional#documentos y el PDF concreto si existe.`);
    lines.push(`- Reglamentos / calendario académico: mencionados en la web pero pueden no tener PDF publicado; no inventar URLs. Derivar a #documentos.`);
    lines.push(`- Campus Virtual (Canvas), Quinttos y Biblioteca Virtual: redirigir a https://www.unibera.edu.ar/mi-ibera (accesos externos pueden no estar publicados).`);
    lines.push(`- Pasá siempre el link de la sección o documento relevante, no solo la home.`);
    lines.push('');

    lines.push(`## Documentos y secciones clave`);
    for (const s of SECTION_ANCHORS) {
      lines.push(`- ${s.label}: ${s.url}`);
    }
    for (const d of KNOWN_DOCUMENTS) {
      lines.push(`- ${d.label}: ${d.url}`);
    }
    if (pdfs.length) {
      lines.push('');
      lines.push(`### PDFs detectados`);
      for (const p of pdfs) {
        lines.push(`- ${p.label}: ${p.href}`);
      }
    }
    lines.push('');

    for (const page of pages) {
      if (!page.ok) {
        lines.push(`## ${page.label} (${page.path})`);
        lines.push(`URL: ${page.url}`);
        lines.push(`(No se pudo obtener esta página: ${page.error || 'error'})`);
        lines.push('');
        continue;
      }
      lines.push(`## ${page.label}`);
      lines.push(`URL: ${page.url}`);
      if (page.title && page.title !== page.label) lines.push(`Título: ${page.title}`);
      lines.push('');
      lines.push(page.text);
      lines.push('');
    }

    return lines.join('\n').trim();
  }
}
