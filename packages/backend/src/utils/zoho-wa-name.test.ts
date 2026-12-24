/**
 * Run: npx tsx src/utils/zoho-wa-name.test.ts
 * Pure unit checks — no Zoho network, no DB.
 */
import assert from 'assert';
import {
  buildConversationNoteTitle,
  isZohoFallbackLastName,
  normalizePhoneDigits,
  parseWhatsAppProfileName,
  resolveZohoLastName,
  ZOHO_FALLBACK_LAST_NAME,
  ZOHO_NOTE_MAX_CHARS,
  ZOHO_TAG_CERRADO,
  ZOHO_TAG_PARCIAL,
} from './zoho-wa-name';

function run() {
  assert.strictEqual(parseWhatsAppProfileName(null), null);
  assert.strictEqual(parseWhatsAppProfileName(''), null);
  assert.strictEqual(parseWhatsAppProfileName('   '), null);

  const one = parseWhatsAppProfileName('Juan');
  assert.ok(one);
  assert.strictEqual(one!.firstName, 'Juan');
  assert.strictEqual(one!.lastName, null);
  assert.strictEqual(resolveZohoLastName(one!.lastName), ZOHO_FALLBACK_LAST_NAME);
  assert.strictEqual(resolveZohoLastName(''), ZOHO_FALLBACK_LAST_NAME);
  assert.strictEqual(resolveZohoLastName('  Pérez  '), 'Pérez');
  assert.ok(isZohoFallbackLastName('SIN APELLIDO'));
  assert.ok(!isZohoFallbackLastName('Pérez'));

  const two = parseWhatsAppProfileName('Juan Pérez');
  assert.ok(two);
  assert.strictEqual(two!.firstName, 'Juan');
  assert.strictEqual(two!.lastName, 'Pérez');

  const three = parseWhatsAppProfileName('  Ana  María  López  ');
  assert.ok(three);
  assert.strictEqual(three!.firstName, 'Ana');
  assert.strictEqual(three!.lastName, 'María López');

  assert.strictEqual(normalizePhoneDigits('+54 9 3794 123456'), '5493794123456');
  assert.strictEqual(normalizePhoneDigits(null), '');

  assert.strictEqual(buildConversationNoteTitle('clxyz123'), 'Volt Chatbot · clxyz123');
  assert.ok(!buildConversationNoteTitle('clxyz123').includes('@'));

  assert.strictEqual(ZOHO_TAG_PARCIAL, 'Chatbot_Parcial');
  assert.strictEqual(ZOHO_TAG_CERRADO, 'Chatbot_Cerrado');
  assert.strictEqual(ZOHO_NOTE_MAX_CHARS, 65535);

  console.log('✅ zoho-wa-name tests passed');
}

run();
