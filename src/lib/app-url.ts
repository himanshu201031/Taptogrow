export const PRODUCTION_URL = 'https://folioqr.premdivyan.dev';

export function configuredAppUrl(): string | undefined {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL' && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  return undefined;
}

// Canonical origin of the site: APP_URL when set, otherwise the production domain in production
// builds and localhost during development.
export function siteUrl(): string {
  return (
    configuredAppUrl() ??
    (process.env.NODE_ENV === 'production' ? PRODUCTION_URL : `http://localhost:${process.env.PORT ?? 3000}`)
  );
}

// Staging and preview deployments set SITE_NOINDEX=true so they never reach a search index.
export function indexingDisabled(): boolean {
  return process.env.SITE_NOINDEX === 'true';
}
