# Activación — Zoho Notes / tags / parcial (IUDI)

## Qué se entregó

- Sync **por conversación**: nota Zoho (`Volt Chatbot · {conversationId}`) + tags `Chatbot_Parcial` / `Chatbot_Cerrado`.
- **Cerrado inmediato** cuando el lead cumple `phone + firstName + lastName + email + offerInterest` (email sigue obligatorio).
- **Parcial diario** ~07:00 `America/Argentina/Cordoba` (worker), solo tenants con `Integration zoho_crm` activa.
- Alta sin contacto existente: `Last_Name` desde apellido real o desde **nombre de perfil WhatsApp API** (mínimo 2 tokens). Si no hay apellido → `needs_review` / `MISSING_LAST_NAME`, sin inventar.
- Multi-match por teléfono → `needs_review` / `MULTI_MATCH`, sin escribir.
- Sin import histórico, sin SalesIQ, sin tocar otros tenants.

## Cómo activar / desactivar

- **On:** `integrations` del tenant con `type=zoho_crm` y `status=active` (como hoy).
- **Off:** `status=inactive` en esa integración → no corre cerrado ni el cron parcial.
- Tags deben existir en Zoho Contacts exactamente como `Chatbot_Parcial` y `Chatbot_Cerrado` (crearlas a mano en Zoho; el código no las inventa).

## Migración

```bash
cd packages/backend
npx prisma migrate deploy
# o en dev: npx prisma migrate dev
```

## Pruebas locales (sin Zoho real)

```bash
cd packages/backend
npx tsx src/utils/zoho-wa-name.test.ts
```

## Validaciones pendientes (antes de producción)

1. `GET /crm/v8/settings/tags?module=Contacts` y confirmar IDs de ambas etiquetas.
2. Probar create/update Note + add/remove tags en sandbox/autorizado (no aspirantes reales).
3. Layout Aspirantes: campos obligatorios / únicos (Mobile vs Email).
4. Autorizar escrituras reales en Zoho cuando IUDI lo confirme.
