CREATE TYPE "ZohoSyncTrigger" AS ENUM ('cron', 'manual');
CREATE TYPE "ZohoSyncRunStatus" AS ENUM ('running', 'success', 'partial', 'failed', 'skipped');

CREATE TABLE "zoho_sync_runs" (
  "id" TEXT NOT NULL,
  "tenant_id" TEXT NOT NULL,
  "triggered_by" "ZohoSyncTrigger" NOT NULL,
  "triggered_by_user_id" TEXT,
  "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finished_at" TIMESTAMP(3),
  "status" "ZohoSyncRunStatus" NOT NULL DEFAULT 'running',
  "candidates" INTEGER NOT NULL DEFAULT 0,
  "synced" INTEGER NOT NULL DEFAULT 0,
  "skipped" INTEGER NOT NULL DEFAULT 0,
  "errors" INTEGER NOT NULL DEFAULT 0,
  "needs_review" INTEGER NOT NULL DEFAULT 0,
  "summary" TEXT,
  "details_json" JSONB,

  CONSTRAINT "zoho_sync_runs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "zoho_sync_runs_tenant_id_started_at_idx" ON "zoho_sync_runs"("tenant_id", "started_at");

ALTER TABLE "zoho_sync_runs" ADD CONSTRAINT "zoho_sync_runs_tenant_id_fkey"
  FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
