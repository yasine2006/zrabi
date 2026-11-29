-- Additive, backwards-compatible half of the bespoke pricing migration.
-- Safe to apply while the previously deployed app is still running: the old
-- code ignores these nullable columns.

ALTER TABLE "rugs"
  ADD COLUMN IF NOT EXISTS "bespokeColorPrices" JSONB,
  ADD COLUMN IF NOT EXISTS "bespokePriceUnit" TEXT;

CREATE INDEX IF NOT EXISTS "rugs_originRegion_status_idx" ON "rugs"("originRegion", "status");

-- The legacy column is still required by the currently deployed app. A default
-- lets the new code create rugs without exposing a Type field to the admin.
ALTER TABLE "rugs" ALTER COLUMN "type" SET DEFAULT 'BENI_OURAIN';
