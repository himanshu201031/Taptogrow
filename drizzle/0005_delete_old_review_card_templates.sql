-- Data cleanup: remove the legacy White and Black Review Card template rows.
-- Boxes that pointed at one of these rows keep their template_id set to NULL
-- by the foreign key (ON DELETE SET NULL).
DELETE FROM "qr_templates"
WHERE theme_config ->> 'cardImageVariant' IN ('white_review_card', 'black_review_card');
