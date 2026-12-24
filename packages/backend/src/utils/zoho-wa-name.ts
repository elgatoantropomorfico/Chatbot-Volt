/** Zoho Contacts exige Last_Name al crear. Placeholder operativo cuando no hay apellido real. */
export const ZOHO_FALLBACK_LAST_NAME = 'SIN APELLIDO';

export function isZohoFallbackLastName(value: string | null | undefined): boolean {
  return (value || '').trim().toUpperCase() === ZOHO_FALLBACK_LAST_NAME;
}

/**
 * Parse WhatsApp API profile name into first/last for Zoho Contacts.
 * Un solo token deja lastName en null; el alta parcial usa ZOHO_FALLBACK_LAST_NAME.
 */
export function parseWhatsAppProfileName(
  profileName: string | null | undefined,
): { firstName: string; lastName: string | null } | null {
  if (!profileName) return null;
  const cleaned = profileName.replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;

  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length === 0) return null;
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: null };
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

/** Apellido real, o SIN APELLIDO para poder crear el Contact en Zoho. */
export function resolveZohoLastName(lastName: string | null | undefined): string {
  const trimmed = (lastName || '').trim();
  if (!trimmed || isZohoFallbackLastName(trimmed)) return ZOHO_FALLBACK_LAST_NAME;
  return trimmed;
}

/** Digits-only compare key for Mobile dedupe (AR-friendly). */
export function normalizePhoneDigits(phone: string | null | undefined): string {
  if (!phone) return '';
  return phone.replace(/\D/g, '');
}

export const ZOHO_NOTE_MAX_CHARS = 65535;

export const ZOHO_TAG_PARCIAL = 'Chatbot_Parcial';
export const ZOHO_TAG_CERRADO = 'Chatbot_Cerrado';

export type ZohoReviewReason =
  | 'MISSING_LAST_NAME'
  | 'MULTI_MATCH'
  | 'TAG_RECONCILE'
  | 'NOTE_TOO_LONG'
  | 'TAGS_MISSING'
  | 'LOCK_HELD';

export function buildConversationNoteTitle(conversationId: string): string {
  return `Volt Chatbot · ${conversationId}`;
}

export function hashConversationHistory(content: string): string {
  // Lazy import-free hash for Node — callers may prefer crypto; keep sync util pure via simple FNV-ish
  // Real MD5 is done in sync service; this export is for tests of title/max only.
  return content;
}
