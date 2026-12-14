/**
 * Parse WhatsApp API profile name into first/last for Zoho Contacts.
 * Zoho requires Last_Name on create — a single-token profile is NOT enough.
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
