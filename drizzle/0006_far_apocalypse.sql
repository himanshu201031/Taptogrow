ALTER TABLE "activation_credentials" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "category_catalog" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "category_tags" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "destination_change_logs" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "destination_change_requests" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "activation_credentials" CASCADE;--> statement-breakpoint
DROP TABLE "category_catalog" CASCADE;--> statement-breakpoint
DROP TABLE "category_tags" CASCADE;--> statement-breakpoint
DROP TABLE "destination_change_logs" CASCADE;--> statement-breakpoint
DROP TABLE "destination_change_requests" CASCADE;--> statement-breakpoint
DROP INDEX "idx_qr_codes_category";--> statement-breakpoint
ALTER TABLE "qr_batches" DROP COLUMN "category";--> statement-breakpoint
ALTER TABLE "qr_codes" DROP COLUMN "category";--> statement-breakpoint
ALTER TABLE "qr_codes" DROP COLUMN "platform";--> statement-breakpoint
ALTER TABLE "qr_codes" DROP COLUMN "hub_mode";--> statement-breakpoint
ALTER TABLE "qr_codes" DROP COLUMN "destination_url";--> statement-breakpoint
ALTER TABLE "qr_templates" DROP COLUMN "compatible_categories";--> statement-breakpoint
DROP TABLE IF EXISTS "custom_urls" CASCADE;