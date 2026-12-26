-- Down migration for 0005_delete_old_review_card_templates.sql.
-- 0005 deleted the two legacy review-card template rows. This restores the
-- template definitions with new IDs. Boxes that pointed at the deleted rows
-- had template_id set to NULL by the foreign key. Restore those template_id
-- values from the backup made before running 0005 if you need the old links.

INSERT INTO "qr_templates" (
  "slug", "name", "description", "compatible_categories",
  "width_mm", "height_mm", "qr_x_mm", "qr_y_mm", "qr_size_mm",
  "title_text", "subtitle_text", "cta_text", "theme_config",
  "version", "is_published", "has_bleed_marks"
)
VALUES
  (
    'google-review-white-card',
    'White Review Card — NFC & QR (90 × 90 mm)',
    'White Google Review counter card with dynamic QR replacement inside corner brackets.',
    '["google_review","social_media","custom_url"]'::jsonb,
    90, 90, 59, 34, 23,
    'Review us on Google',
    'A small review makes a big difference!',
    'SCAN QR CODE',
    '{"backgroundHex":"#FFFFFF","accentHex":"#1D4ED8","textHex":"#0F172A","mutedTextHex":"#475569","borderHex":"#CBD5E1","layoutVariant":"card","cardImageVariant":"white_review_card"}'::jsonb,
    1, true, false
  ),
  (
    'google-review-black-card',
    'Black & Gold Review Card — NFC & QR (90 × 90 mm)',
    'Black and gold Google Review card with ornate border and dynamic QR replacement.',
    '["google_review","social_media","custom_url"]'::jsonb,
    90, 90, 60, 32, 24,
    'Review us on Google',
    'Your Feedback Helps Us Grow',
    'SCAN QR CODE',
    '{"backgroundHex":"#0B0B0B","accentHex":"#EAB308","textHex":"#FFFFFF","mutedTextHex":"#FACC15","borderHex":"#CA8A04","layoutVariant":"card","cardImageVariant":"black_review_card"}'::jsonb,
    1, true, false
  )
ON CONFLICT ("slug") DO NOTHING;
