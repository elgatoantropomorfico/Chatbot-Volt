-- CreateEnum
CREATE TYPE "WebSyncTrigger" AS ENUM ('cron', 'manual', 'system');

-- CreateEnum
CREATE TYPE "WebSyncRunStatus" AS ENUM ('running', 'success', 'partial', 'failed', 'skipped_no_changes');

-- CreateTable
CREATE TABLE "tenant_web_contexts" (
    "tenant_id" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "source_base_url" TEXT NOT NULL DEFAULT 'https://www.unibera.edu.ar',
    "whitelist_json" JSONB NOT NULL,
    "web_context_markdown" TEXT,
    "web_catalog_json" JSONB,
    "content_hash" TEXT,
    "last_synced_at" TIMESTAMP(3),
    "last_sync_status" TEXT,
    "last_sync_error" TEXT,
    "last_triggered_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenant_web_contexts_pkey" PRIMARY KEY ("tenant_id")
);

-- CreateTable
CREATE TABLE "web_sync_runs" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "triggered_by" "WebSyncTrigger" NOT NULL,
    "triggered_by_user_id" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finished_at" TIMESTAMP(3),
    "status" "WebSyncRunStatus" NOT NULL DEFAULT 'running',
    "pages_fetched" INTEGER NOT NULL DEFAULT 0,
    "pages_changed" INTEGER NOT NULL DEFAULT 0,
    "pdfs_found" INTEGER NOT NULL DEFAULT 0,
    "content_hash_before" TEXT,
    "content_hash_after" TEXT,
    "error_summary" TEXT,
    "details_json" JSONB,

    CONSTRAINT "web_sync_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "web_sync_runs_tenant_id_started_at_idx" ON "web_sync_runs"("tenant_id", "started_at");

-- AddForeignKey
ALTER TABLE "tenant_web_contexts" ADD CONSTRAINT "tenant_web_contexts_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "web_sync_runs" ADD CONSTRAINT "web_sync_runs_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
