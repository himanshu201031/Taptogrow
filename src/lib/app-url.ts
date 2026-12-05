export function configuredAppUrl(): string | undefined {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL' && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  return undefined;
}

// Canonical origin for metadata. Production must set APP_URL; the fallback only serves local development.
export function siteUrl(): string {
  return configuredAppUrl() ?? `http://localhost:${process.env.PORT ?? 3000}`;
}

// Staging and preview deployments set SITE_NOINDEX=true so they never reach a search index.
export function indexingDisabled(): boolean {
  return process.env.SITE_NOINDEX === 'true';
}
