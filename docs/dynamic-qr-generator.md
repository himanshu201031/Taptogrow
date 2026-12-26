# QR Box Generator and Print Export

## Overview

The QR box generator is an admin tool. It creates a set of permanent QR/NFC boxes for one shop, or
unassigned stock to link to a shop later. Every box opens the shop's page through `/q/<publicCode>`.

## Product rules

1. **Permanent link.** Each box has one system-assigned `/q/<code>` URL. The admin cannot edit it.
2. **Shop page.** Scanning a box opens the linked shop's page. The owner edits shop details, links and
   each box's page design in the dashboard.
3. **Admin only.** Only the admin creates boxes and exports print files. Shop owners keep their boxes
   and can open their own box details, but cannot create or print boxes.
4. **No categories or destination URLs.** Boxes do not choose a QR category and do not store a
   destination URL. All print templates work for every box.

## User flow (`/admin/batches`)

1. Enter a batch name, quantity (`1–100`), optional order reference and optional shop.
2. Pick a print template, or leave the default. The default is the A6 Menu & Link Poster, with the
   first published template as the fallback.
3. The backend creates one batch row and one `qr_codes` row per box in a single transaction.
4. Export the batch:
   - **ZIP** (`/api/admin/batches/:id/export.zip`): single-box PDFs, vector QR SVGs, A4 sheet and
     inventory CSV.
   - **A4 PDF** (`/api/admin/batches/:id/export-a4.pdf`): multi-up sheet for the batch.
   - **CSV** (`/api/admin/batches/:id/inventory.csv`): box codes, permanent links and labels.

## Box print studio (`/admin/qr-codes/[id]`)

- Upload a custom stand image and place the QR on it (`CustomStandStudio`).
- Pick a ready-to-print template and export PDF, A4 sheet, PNG or SVG.
- A box with no saved `template_id` uses the default template and shows a notice in the studio.

## API endpoints

- `GET /api/admin/batches` — List batches.
- `POST /api/admin/batches` — Create a batch of boxes.
- `GET /api/qr-codes?batchId=:id` — List boxes in a batch.
- `GET /api/admin/batches/:id/export-a4.pdf` — A4 sheet PDF.
- `GET /api/admin/batches/:id/export.zip` — Batch ZIP package.
- `GET /api/admin/batches/:id/inventory.csv` — Inventory CSV.
- `GET /api/qr-codes/:id/export.pdf` — Single-box template PDF.
- `GET /api/qr-codes/:id/export-a4.pdf` — Single-box A4 sheet PDF.
- `GET /api/qr-codes/:id/export-stand.pdf` — Custom stand PDF.
- `GET /api/qr-codes/:id/preview.svg` — Template preview SVG.
- `GET /api/qr-codes/:id/qr.png` and `/qr.svg` — Raw QR artwork.
- `GET /api/public/templates` — Published print templates.
- `PATCH /api/qr-codes/:id/template` — Save the box's template choice (admin only).
