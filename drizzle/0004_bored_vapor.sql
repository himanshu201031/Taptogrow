CREATE TABLE "qr_stand_designs" (
	"qr_code_id" integer PRIMARY KEY NOT NULL,
	"image" text NOT NULL,
	"qr_x" integer DEFAULT 40 NOT NULL,
	"qr_y" integer DEFAULT 40 NOT NULL,
	"qr_size" integer DEFAULT 20 NOT NULL,
	"page_width_mm" integer DEFAULT 100 NOT NULL,
	"page_height_mm" integer DEFAULT 150 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "qr_stand_designs" ADD CONSTRAINT "qr_stand_designs_qr_code_id_qr_codes_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."qr_codes"("id") ON DELETE cascade ON UPDATE no action;