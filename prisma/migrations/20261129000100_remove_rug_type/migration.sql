-- Apply together with the new code deployment, not before: the currently
-- deployed version still selects and writes the `type` and `rugType` columns.

DROP INDEX IF EXISTS "rugs_type_status_idx";

ALTER TABLE "rugs" DROP COLUMN IF EXISTS "type";
ALTER TABLE "custom_orders" DROP COLUMN IF EXISTS "rugType";

DROP TYPE IF EXISTS "RugType";
