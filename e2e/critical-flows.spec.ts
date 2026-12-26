import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const ADMIN_EMAIL = 'e2e-admin@example.com';
const PASSWORD = 'E2E-Password-123!';
const SEEDED_CODE = 'E2ECAFE01';

async function signInAsAdmin(page: Page) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.fill('#signin-email', ADMIN_EMAIL);
  await page.fill('#signin-password', PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL((url) => url.pathname === '/admin');
}

async function openSeededBox(page: Page): Promise<number> {
  await signInAsAdmin(page);
  await page.goto('/admin/qr-codes', { waitUntil: 'domcontentloaded' });
  const row = page.locator('tbody tr', { hasText: `/q/${SEEDED_CODE}` });
  await expect(row).toBeVisible();
  await row.getByRole('link', { name: 'Manage / Print' }).click();
  await page.waitForURL(/\/admin\/qr-codes\/\d+$/);
  const match = page.url().match(/\/admin\/qr-codes\/(\d+)$/);
  if (!match) throw new Error(`Unexpected QR detail URL: ${page.url()}`);
  return Number(match[1]);
}

function expectPdf(bytes: Buffer) {
  expect(bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  expect(bytes.length).toBeGreaterThan(1000);
}

function expectPng(bytes: Buffer) {
  expect([...bytes.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  expect(bytes.length).toBeGreaterThan(1000);
}

function expectSvg(bytes: Buffer) {
  expect(bytes.toString('utf8')).toContain('<svg');
  expect(bytes.length).toBeGreaterThan(500);
}

async function downloadAndCheck(
  page: Page,
  buttonName: string,
  filename: string,
  check: (bytes: Buffer) => void
) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: buttonName, exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toBe(filename);
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  check(fs.readFileSync(filePath as string));
}

test.describe.configure({ mode: 'serial' });

test('login rejects a bad password and signs an admin in', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.fill('#signin-email', ADMIN_EMAIL);
  await page.fill('#signin-password', 'wrong-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Incorrect login or password' })).toBeVisible();

  await page.fill('#signin-password', PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL((url) => url.pathname === '/admin');
  await expect(page).toHaveURL(/\/admin$/);
});

test('admin creates a template and toggles its published state', async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto('/admin/templates', { waitUntil: 'domcontentloaded' });

  const suffix = Date.now().toString(36);
  const templateName = `E2E Template ${suffix}`;
  await page.getByRole('button', { name: 'New Template' }).click();
  await page.getByPlaceholder('e.g., Retail Counter Stand (85 × 110 mm)').fill(templateName);
  await page.getByPlaceholder('retail-counter-stand').fill(`e2e-${suffix}`);
  await page.getByPlaceholder('High-contrast counter display card').fill('Created by browser test');
  await page.getByRole('button', { name: 'Publish Template' }).click();

  const row = page.locator('tbody tr', { hasText: templateName });
  await expect(row).toBeVisible();
  await expect(row.getByText('Published', { exact: true })).toBeVisible();

  await row.getByRole('button', { name: 'Unpublish', exact: true }).click();
  await expect(row.getByText('Unpublished', { exact: true })).toBeVisible();

  await row.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(row.getByText('Published', { exact: true })).toBeVisible();
});

test('admin creates a QR stand from the list and opens it', async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto('/admin/qr-codes', { waitUntil: 'domcontentloaded' });

  const label = `E2E Stand ${Date.now().toString(36)}`;
  await page.getByRole('button', { name: 'New QR Stand' }).click();
  const dialog = page.getByRole('dialog', { name: 'New QR Stand' });
  await dialog.getByRole('combobox', { name: 'Shop' }).click();
  await page.getByRole('option', { name: 'E2E Cafe' }).click();
  await dialog.locator('#qr-box-label').fill(label);
  await dialog.getByRole('button', { name: 'Create QR Stand' }).click();
  await expect(dialog).toBeHidden();

  const row = page.locator('tbody tr', { hasText: label });
  await expect(row).toBeVisible();
  await expect(row).toContainText('E2E Cafe');
  await row.getByRole('link', { name: 'Manage / Print' }).click();
  await page.waitForURL(/\/admin\/qr-codes\/\d+$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^[A-Z0-9]+$/);
});

test('admin saves the page design for a QR stand', async ({ page }) => {
  const boxId = await openSeededBox(page);
  const title = `Saved title ${Date.now().toString(36)}`;
  await page.locator('#ps-title').fill(title);
  await page.locator('#ps-tagline').fill('Saved by the browser test');
  await page.getByRole('button', { name: 'Save Design' }).click();
  await expect(page.getByRole('status')).toContainText('Design saved.');
  await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible();

  await page.reload();
  await expect(page.locator('#ps-title')).toHaveValue(title);
  await expect(page.locator('#ps-tagline')).toHaveValue('Saved by the browser test');

  const saved = await page.request.get(`/api/qr-codes/${boxId}/design`);
  expect(saved.status()).toBe(200);
  const body = (await saved.json()) as { design: { title: string; tagline: string } };
  expect(body.design.title).toBe(title);
  expect(body.design.tagline).toBe('Saved by the browser test');
});

test('admin selects a print template and downloads PDF, A4, PNG and SVG', async ({ page }) => {
  const boxId = await openSeededBox(page);

  const templatesToggle = page.getByRole('button', { name: /Ready-to-Print Templates/ });
  if ((await templatesToggle.getAttribute('aria-expanded')) !== 'true') {
    await templatesToggle.click();
  }
  await expect(
    page.getByText('This box has no saved template. The default template is selected.')
  ).toBeVisible();
  await expect(page.getByRole('img', { name: `Print template preview for ${SEEDED_CODE}` })).toBeVisible();

  const selectResponse = page.waitForResponse(
    (res) =>
      res.url().endsWith(`/api/qr-codes/${boxId}/template`) && res.request().method() === 'PATCH'
  );
  await page.getByRole('button', { name: /E2E Counter Stand/ }).click();
  const saved = await selectResponse;
  expect(saved.ok()).toBeTruthy();
  const selected = (await saved.json()) as { qrCode: { templateId: number } };
  const templateId = selected.qrCode.templateId;
  expect(templateId).toBeGreaterThan(0);
  await expect(page.getByText('Default print template updated.')).toBeVisible();
  await expect(page.getByRole('img', { name: `Print template preview for ${SEEDED_CODE}` })).toBeVisible();

  const assets = [
    {
      button: 'Print-Ready PDF',
      url: `/api/qr-codes/${boxId}/export.pdf?templateId=${templateId}`,
      downloadName: `taptogrow-${SEEDED_CODE}.pdf`,
      dispositionName: `taptogrow-${SEEDED_CODE}-e2e-counter-stand.pdf`,
      contentType: 'application/pdf',
      check: expectPdf,
    },
    {
      button: 'A4 Multi-Up Sheet',
      url: `/api/qr-codes/${boxId}/export-a4.pdf?templateId=${templateId}`,
      downloadName: `taptogrow-${SEEDED_CODE}-a4-sheet.pdf`,
      dispositionName: `taptogrow-${SEEDED_CODE}-a4-sheet.pdf`,
      contentType: 'application/pdf',
      check: expectPdf,
    },
    {
      button: 'High-Res QR PNG',
      url: `/api/qr-codes/${boxId}/qr.png`,
      downloadName: `qr-${SEEDED_CODE}.png`,
      dispositionName: `qr-${SEEDED_CODE}.png`,
      contentType: 'image/png',
      check: expectPng,
    },
    {
      button: 'Vector QR SVG',
      url: `/api/qr-codes/${boxId}/qr.svg`,
      downloadName: `qr-${SEEDED_CODE}.svg`,
      dispositionName: `qr-${SEEDED_CODE}.svg`,
      contentType: 'image/svg+xml',
      check: expectSvg,
    },
  ];

  for (const asset of assets) {
    const response = await page.request.get(asset.url);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain(asset.contentType);
    expect(response.headers()['content-disposition']).toContain(asset.dispositionName);
    asset.check(await response.body());
    await downloadAndCheck(page, asset.button, asset.downloadName, asset.check);
  }
});
