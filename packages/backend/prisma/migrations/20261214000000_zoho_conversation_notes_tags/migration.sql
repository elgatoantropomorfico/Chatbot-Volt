-- AlterEnum: ZohoSyncStatus += needs_review
ALTER TYPE "ZohoSyncStatus" ADD VALUE 'needs_review';

-- CreateEnum ZohoConversationSyncKind
CREATE TYPE "ZohoConversationSyncKind" AS ENUM ('none', 'partial', 'closed');

-- CreateEnum ZohoConversationSyncStatus
CREATE TYPE "ZohoConversationSyncStatus" AS ENUM ('pending', 'synced', 'error', 'needs_review');

-- Lead: review reason
ALTER TABLE "leads" ADD COLUMN "zoho_review_reason" TEXT;

-- Conversation: Zoho note/tag sync state
ALTER TABLE "conversations" ADD COLUMN "zoho_note_id" TEXT;
ALTER TABLE "conversations" ADD COLUMN "zoho_sync_kind" "ZohoConversationSyncKind" NOT NULL DEFAULT 'none';
ALTER TABLE "conversations" ADD COLUMN "zoho_sync_status" "ZohoConversationSyncStatus" NOT NULL DEFAULT 'pending';
ALTER TABLE "conversations" ADD COLUMN "zoho_history_hash" TEXT;
ALTER TABLE "conversations" ADD COLUMN "zoho_last_sync_at" TIMESTAMP(3);
ALTER TABLE "conversations" ADD COLUMN "zoho_last_error" TEXT;
ALTER TABLE "conversations" ADD COLUMN "zoho_review_reason" TEXT;
ALTER TABLE "conversations" ADD COLUMN "zoho_sync_lock_at" TIMESTAMP(3);

CREATE INDEX "conversations_tenant_id_zoho_sync_kind_zoho_sync_status_idx"
  ON "conversations"("tenant_id", "zoho_sync_kind", "zoho_sync_status");
