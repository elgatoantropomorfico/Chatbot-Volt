-- Reset de contexto sin borrar historial: la IA solo lee mensajes posteriores

ALTER TABLE "conversations"
  ADD COLUMN IF NOT EXISTS "context_reset_at" TIMESTAMP(3);
