CREATE TABLE "activation_credentials" (
	"id" serial PRIMARY KEY NOT NULL,
	"qr_code_id" integer NOT NULL,
	"secret_hash" text NOT NULL,
	"hint" text NOT NULL,
	"expires_at" timestamp,
	"used_at" timestamp,
	"revoked_at" timestamp,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admins" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text,
	"password_hash" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "admins_uid_unique" UNIQUE("uid"),
	CONSTRAINT "admins_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"actor_uid" text NOT NULL,
	"actor_email" text,
	"action" text NOT NULL,
	"target_type" text NOT NULL,
	"target_id" text NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "business_link_clicks" (
	"id" serial PRIMARY KEY NOT NULL,
	"business_id" integer NOT NULL,
	"business_link_id" integer,
	"qr_code_id" integer,
	"link_type" text NOT NULL,
	"device_type" text NOT NULL,
	"clicked_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "business_links" (
	"id" serial PRIMARY KEY NOT NULL,
	"business_id" integer NOT NULL,
	"qr_code_id" integer,
	"link_type" text NOT NULL,
	"label" text NOT NULL,
	"description" text,
	"destination_url" text NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_enabled" boolean DEFAULT true NOT NULL,
	"click_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "business_usage" (
	"id" serial PRIMARY KEY NOT NULL,
	"business_id" integer NOT NULL,
	"period_key" text NOT NULL,
	"generation_count" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "businesses" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_uid" text NOT NULL,
	"name" text NOT NULL,
	"category_slug" text DEFAULT 'other' NOT NULL,
	"category_custom_name" text,
	"branch_name" text,
	"public_address" text,
	"opening_hours" text,
	"contact_phone" text,
	"description" text,
	"logo_url" text,
	"theme_preset" text DEFAULT 'obsidian_neon' NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"preferred_languages" jsonb DEFAULT '["en","hi","hinglish"]'::jsonb NOT NULL,
	"ai_assistant_enabled" boolean DEFAULT true NOT NULL,
	"monthly_ai_quota" integer DEFAULT 250 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "category_catalog" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "category_catalog_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "category_tags" (
	"id" serial PRIMARY KEY NOT NULL,
	"category_id" integer NOT NULL,
	"tag_key" text NOT NULL,
	"label" text NOT NULL,
	"sentiment" text NOT NULL,
	"is_core" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "destination_change_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"qr_code_id" integer NOT NULL,
	"changed_by_uid" text NOT NULL,
	"old_destination_url" text,
	"new_destination_url" text NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "destination_change_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"qr_code_id" integer NOT NULL,
	"requester_uid" text NOT NULL,
	"requester_email" text NOT NULL,
	"requested_url" text NOT NULL,
	"requested_platform" text,
	"reason" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"admin_note" text,
	"reviewed_by_uid" text,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outbox_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_type" text NOT NULL,
	"payload" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_error" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"dispatched_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "prompt_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"category_slug" text NOT NULL,
	"template_key" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"system_prompt" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by_uid" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "qr_batches" (
	"id" serial PRIMARY KEY NOT NULL,
	"batch_code" text NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"order_reference" text,
	"quantity_requested" integer NOT NULL,
	"quantity_created" integer NOT NULL,
	"created_by_uid" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "qr_batches_batch_code_unique" UNIQUE("batch_code")
);
--> statement-breakpoint
CREATE TABLE "qr_codes" (
	"id" serial PRIMARY KEY NOT NULL,
	"public_code" text NOT NULL,
	"category" text NOT NULL,
	"platform" text,
	"owner_uid" text,
	"business_id" integer,
	"hub_mode" boolean DEFAULT false NOT NULL,
	"created_by_uid" text NOT NULL,
	"batch_id" integer,
	"template_id" integer,
	"status" text DEFAULT 'unconfigured' NOT NULL,
	"destination_url" text,
	"destination_label" text,
	"business_name" text,
	"configured_by_uid" text,
	"configured_at" timestamp,
	"scan_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "qr_codes_public_code_unique" UNIQUE("public_code")
);
--> statement-breakpoint
CREATE TABLE "qr_page_designs" (
	"qr_code_id" integer PRIMARY KEY NOT NULL,
	"design" jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "qr_scan_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"qr_code_id" integer NOT NULL,
	"category" text NOT NULL,
	"device_type" text NOT NULL,
	"scanned_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "qr_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"compatible_categories" jsonb NOT NULL,
	"width_mm" integer NOT NULL,
	"height_mm" integer NOT NULL,
	"qr_x_mm" integer NOT NULL,
	"qr_y_mm" integer NOT NULL,
	"qr_size_mm" integer NOT NULL,
	"title_text" text NOT NULL,
	"subtitle_text" text NOT NULL,
	"cta_text" text NOT NULL,
	"theme_config" jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"has_bleed_marks" boolean DEFAULT false NOT NULL,
	"created_by_uid" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "qr_templates_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "review_generation_jobs" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_uuid" text NOT NULL,
	"business_id" integer,
	"qr_code_id" integer NOT NULL,
	"session_id" text NOT NULL,
	"idempotency_key" text NOT NULL,
	"rating" integer NOT NULL,
	"experience_tag_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"other_detail" text,
	"comments" text,
	"language" text DEFAULT 'en' NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"prompt_template_key" text NOT NULL,
	"prompt_template_version" integer DEFAULT 1 NOT NULL,
	"assistant_status" text,
	"review_draft" text,
	"follow_up_question" text,
	"error_code" text,
	"attempt_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	CONSTRAINT "review_generation_jobs_job_uuid_unique" UNIQUE("job_uuid"),
	CONSTRAINT "review_generation_jobs_idempotency_key_unique" UNIQUE("idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"user_uid" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text,
	"phone" text,
	"display_name" text,
	"avatar_url" text,
	"role" text DEFAULT 'customer' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"password_hash" text,
	"google_sub" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_uid_unique" UNIQUE("uid"),
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_phone_unique" UNIQUE("phone"),
	CONSTRAINT "users_google_sub_unique" UNIQUE("google_sub")
);
--> statement-breakpoint
ALTER TABLE "activation_credentials" ADD CONSTRAINT "activation_credentials_qr_code_id_qr_codes_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."qr_codes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_link_clicks" ADD CONSTRAINT "business_link_clicks_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_link_clicks" ADD CONSTRAINT "business_link_clicks_business_link_id_business_links_id_fk" FOREIGN KEY ("business_link_id") REFERENCES "public"."business_links"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_link_clicks" ADD CONSTRAINT "business_link_clicks_qr_code_id_qr_codes_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."qr_codes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_links" ADD CONSTRAINT "business_links_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_links" ADD CONSTRAINT "business_links_qr_code_id_qr_codes_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."qr_codes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_usage" ADD CONSTRAINT "business_usage_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category_tags" ADD CONSTRAINT "category_tags_category_id_category_catalog_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."category_catalog"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "destination_change_logs" ADD CONSTRAINT "destination_change_logs_qr_code_id_qr_codes_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."qr_codes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "destination_change_requests" ADD CONSTRAINT "destination_change_requests_qr_code_id_qr_codes_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."qr_codes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qr_codes" ADD CONSTRAINT "qr_codes_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qr_codes" ADD CONSTRAINT "qr_codes_batch_id_qr_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."qr_batches"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qr_codes" ADD CONSTRAINT "qr_codes_template_id_qr_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."qr_templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qr_page_designs" ADD CONSTRAINT "qr_page_designs_qr_code_id_qr_codes_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."qr_codes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qr_scan_events" ADD CONSTRAINT "qr_scan_events_qr_code_id_qr_codes_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."qr_codes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_generation_jobs" ADD CONSTRAINT "review_generation_jobs_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_generation_jobs" ADD CONSTRAINT "review_generation_jobs_qr_code_id_qr_codes_id_fk" FOREIGN KEY ("qr_code_id") REFERENCES "public"."qr_codes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_activation_credentials_qr_code_id" ON "activation_credentials" USING btree ("qr_code_id");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_created_at" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_link_clicks_business_id" ON "business_link_clicks" USING btree ("business_id");--> statement-breakpoint
CREATE INDEX "idx_link_clicks_link_id" ON "business_link_clicks" USING btree ("business_link_id");--> statement-breakpoint
CREATE INDEX "idx_link_clicks_clicked_at" ON "business_link_clicks" USING btree ("clicked_at");--> statement-breakpoint
CREATE INDEX "idx_business_links_business_id" ON "business_links" USING btree ("business_id");--> statement-breakpoint
CREATE INDEX "idx_business_links_qr_code_id" ON "business_links" USING btree ("qr_code_id");--> statement-breakpoint
CREATE INDEX "idx_business_links_type" ON "business_links" USING btree ("link_type");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_business_usage_biz_period" ON "business_usage" USING btree ("business_id","period_key");--> statement-breakpoint
CREATE INDEX "idx_businesses_owner_uid" ON "businesses" USING btree ("owner_uid");--> statement-breakpoint
CREATE INDEX "idx_businesses_category_slug" ON "businesses" USING btree ("category_slug");--> statement-breakpoint
CREATE INDEX "idx_category_tags_category_id" ON "category_tags" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_category_tags_cat_key_ver" ON "category_tags" USING btree ("category_id","tag_key","version");--> statement-breakpoint
CREATE INDEX "idx_dest_change_logs_qr_code_id" ON "destination_change_logs" USING btree ("qr_code_id");--> statement-breakpoint
CREATE INDEX "idx_change_requests_qr_code_id" ON "destination_change_requests" USING btree ("qr_code_id");--> statement-breakpoint
CREATE INDEX "idx_change_requests_status" ON "destination_change_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_outbox_events_status" ON "outbox_events" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_prompt_templates_category_slug" ON "prompt_templates" USING btree ("category_slug");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_prompt_templates_key_ver" ON "prompt_templates" USING btree ("template_key","version");--> statement-breakpoint
CREATE INDEX "idx_qr_codes_owner_uid" ON "qr_codes" USING btree ("owner_uid");--> statement-breakpoint
CREATE INDEX "idx_qr_codes_business_id" ON "qr_codes" USING btree ("business_id");--> statement-breakpoint
CREATE INDEX "idx_qr_codes_category" ON "qr_codes" USING btree ("category");--> statement-breakpoint
CREATE INDEX "idx_qr_codes_status" ON "qr_codes" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_scan_events_qr_code_id" ON "qr_scan_events" USING btree ("qr_code_id");--> statement-breakpoint
CREATE INDEX "idx_scan_events_scanned_at" ON "qr_scan_events" USING btree ("scanned_at");--> statement-breakpoint
CREATE INDEX "idx_review_jobs_business_id" ON "review_generation_jobs" USING btree ("business_id");--> statement-breakpoint
CREATE INDEX "idx_review_jobs_session_id" ON "review_generation_jobs" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "idx_review_jobs_status" ON "review_generation_jobs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_sessions_user_uid" ON "sessions" USING btree ("user_uid");