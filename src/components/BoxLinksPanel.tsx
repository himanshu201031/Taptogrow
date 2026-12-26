import { ExternalLink, Loader2, RotateCcw, SlidersHorizontal, Smartphone } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../lib/api.ts';
import { DEFAULT_PAGE_DESIGN, pageDesignSchema, type PageDesign } from '../lib/pageDesign.ts';
import { HUB_LINK_LABELS } from '../lib/validation/qr.ts';
import type { BusinessLinkDto, PublicSmartHubDto } from '../types/domain.ts';
import { useConfirm } from './ConfirmDialog.tsx';
import { PageStudio } from './PageStudio.tsx';
import { ShopLinksEditor } from './shop/ShopLinksEditor.tsx';
import { SmartHubView } from './shop/SmartHubView.tsx';

interface BoxLinksResponse {
  publicCode: string;
  usesShopLinks: boolean;
  links: BusinessLinkDto[];
  shopLinks: BusinessLinkDto[];
}

// What one QR box shows when scanned. Boxes of the same shop share the shop's details, but each
// box can be given its own links (e.g. a table box with the menu, a counter box with reviews).
export function BoxLinksPanel(props: { qrCodeId: number; publicCode: string; shopLinksHref: string }) {
  const { qrCodeId, publicCode, shopLinksHref } = props;
  const confirm = useConfirm();
  const [data, setData] = useState<BoxLinksResponse | null>(null);
  const [preview, setPreview] = useState<PublicSmartHubDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Page design: `design` is what is being edited, `savedDesign` is what customers see now
  const [design, setDesign] = useState<PageDesign>(DEFAULT_PAGE_DESIGN);
  const [savedDesign, setSavedDesign] = useState<PageDesign | null>(null);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [savingDesign, setSavingDesign] = useState(false);
  const [designNotice, setDesignNotice] = useState<string | null>(null);
  const designDirty = useMemo(
    () => JSON.stringify(design) !== JSON.stringify(savedDesign ?? DEFAULT_PAGE_DESIGN),
    [design, savedDesign]
  );

  const basePath = `/api/qr-codes/${qrCodeId}/links`;

  const load = useCallback(() => {
    setError(null);
    return Promise.all([
      apiFetch<BoxLinksResponse>(basePath),
      // The real public payload for this box, so the preview is exactly what a scan shows
      fetch(`/api/public/business/${encodeURIComponent(publicCode)}`)
        .then((res) => res.json() as Promise<PublicSmartHubDto>)
        .catch(() => null),
    ])
      .then(([links, hub]) => {
        setData(links);
        setPreview(hub ? { ...hub, isPreview: true } : null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load this QR stand.'))
      .finally(() => setLoading(false));
  }, [basePath, publicCode]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  useEffect(() => {
    let active = true;
    apiFetch<{ design: PageDesign | null }>(`/api/qr-codes/${qrCodeId}/design`)
      .then((res) => {
        if (!active) return;
        setSavedDesign(res.design);
        setDesign(res.design ?? DEFAULT_PAGE_DESIGN);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [qrCodeId]);

  const handleSaveDesign = async () => {
    const check = pageDesignSchema.safeParse(design);
    if (!check.success) {
      setError(check.error.issues[0]?.message ?? 'This design cannot be saved.');
      return;
    }
    setSavingDesign(true);
    setError(null);
    setDesignNotice(null);
    try {
      const res = await apiFetch<{ design: PageDesign | null }>(`/api/qr-codes/${qrCodeId}/design`, {
        method: 'PUT',
        body: JSON.stringify(check.data),
      });
      setSavedDesign(res.design);
      setDesign(res.design ?? DEFAULT_PAGE_DESIGN);
      setDesignNotice('Design saved. Customers see it on their next scan.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save the design.');
    } finally {
      setSavingDesign(false);
    }
  };

  const handleResetDesign = async () => {
    const ok = await confirm({
      title: 'Reset this page design?',
      message: savedDesign
        ? 'Fonts, colours, images and stickers on this QR stand will be removed and it will use the shop theme. Links are not affected.'
        : 'Your unsaved changes will be discarded.',
      confirmLabel: 'Reset',
      cancelLabel: 'Keep it',
      tone: 'danger',
    });
    if (!ok) return;
    setSelectedLayerId(null);
    setDesignNotice(null);
    if (!savedDesign) {
      setDesign(DEFAULT_PAGE_DESIGN);
      return;
    }
    setSavingDesign(true);
    setError(null);
    try {
      await apiFetch(`/api/qr-codes/${qrCodeId}/design`, { method: 'DELETE' });
      setSavedDesign(null);
      setDesign(DEFAULT_PAGE_DESIGN);
      setDesignNotice('Design reset. This QR stand uses the shop theme again.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset the design.');
    } finally {
      setSavingDesign(false);
    }
  };

  const switchMode = async (action: () => Promise<unknown>) => {
    setSwitching(true);
    setError(null);
    try {
      await action();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update this QR stand.');
    } finally {
      setSwitching(false);
    }
  };

  const handleCustomise = () =>
    switchMode(() => apiFetch(`${basePath}/customise`, { method: 'POST' }));

  const handleReset = async () => {
    const ok = await confirm({
      title: 'Use the shop links on this QR stand?',
      message: "This QR stand's own links will be removed and it will show the same links as your shop page.",
      confirmLabel: 'Use shop links',
      cancelLabel: 'Keep its own',
      tone: 'danger',
    });
    if (ok) await switchMode(() => apiFetch(basePath, { method: 'DELETE' }));
  };

  if (loading) {
    return (
      <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-8 flex items-center justify-center gap-2 text-sm text-white/60">
        <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
        <span>Loading what this QR stand shows…</span>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6 text-sm text-white/65">
        {error ?? 'This QR stand is not linked to a shop yet, so it has nothing to show.'}
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-4">
        {error && (
          <div role="alert" className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}
        {designNotice && (
          <div role="status" className="text-sm text-[#58B58C] bg-[#0F241B] border border-[#58B58C]/35 rounded-2xl px-4 py-3">
            {designNotice}
          </div>
        )}

        <PageStudio
          design={design}
          shopName={preview?.business?.name ?? ''}
          shopTagline={preview?.business?.description ?? ''}
          selectedLayerId={selectedLayerId}
          onSelectLayer={setSelectedLayerId}
          onChange={(next) => {
            setDesign(next);
            setDesignNotice(null);
          }}
          dirty={designDirty}
          hasSavedDesign={savedDesign !== null}
          saving={savingDesign}
          onSave={handleSaveDesign}
          onReset={handleResetDesign}
          linkCount={data.usesShopLinks ? data.shopLinks.length : data.links.length}
          usesShopLinks={data.usesShopLinks}
          onAddLink={async (link) => {
            // A box showing the shop links first gets its own copy, so adding one link
            // does not make the others disappear from this box.
            if (data.usesShopLinks && data.shopLinks.length > 0) {
              await apiFetch(`${basePath}/customise`, { method: 'POST' });
            }
            await apiFetch(basePath, { method: 'POST', body: JSON.stringify(link) });
            await load();
          }}
        />

        {data.usesShopLinks ? (
          <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.10]">
              <h2 className="text-sm font-semibold text-white">Links on This QR Stand</h2>
              <span className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-white/[0.08] text-white/75">
                Same as shop page
              </span>
            </div>
            <p className="text-xs text-white/60 mt-3 leading-relaxed">
              This QR stand shows your shop&apos;s links. Give it its own links if it should show
              something different, for example a menu on one QR stand and reviews on another.
            </p>

            {data.shopLinks.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {data.shopLinks.map((link) => (
                  <li
                    key={link.id}
                    className="px-3 py-2 rounded-xl bg-[#141418] border border-white/[0.08] flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="font-medium text-white truncate">{link.label}</span>
                    <span className="text-white/50 shrink-0">
                      {link.isEnabled ? HUB_LINK_LABELS[link.linkType] : 'Hidden'}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={switching}
                onClick={handleCustomise}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
              >
                {switching ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Give This Stand Its Own Links</span>
              </button>
              <a
                href={shopLinksHref}
                className="px-4 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl"
              >
                Edit Shop Links
              </a>
            </div>
            {data.shopLinks.length === 0 && (
              <p className="text-xs text-white/50 mt-3">
                Your shop page has no links yet. You can add them there, or add links just for this stand.
              </p>
            )}
          </section>
        ) : (
          <>
            <ShopLinksEditor
              links={data.links}
              basePath={basePath}
              title="Links on This Stand"
              hint="Only this stand shows these links. Your other stands are not affected. Changes go live straight away."
              onChanged={() => void load()}
            />
            <button
              type="button"
              disabled={switching}
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] disabled:opacity-50 rounded-xl"
            >
              {switching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Use Shop Links Again</span>
            </button>
          </>
        )}
      </div>

      <aside className="lg:col-span-5 lg:self-start lg:sticky lg:top-24 space-y-3">
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Smartphone className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
            <span>What this stand shows</span>
          </div>
          <a
            href={`/q/${encodeURIComponent(publicCode)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#68EF3F] hover:underline"
          >
            <span>Open live page</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
        {preview ? (
          <SmartHubView
            hub={preview}
            embeddedPreview
            showPreviewBanner={false}
            design={design}
            layerEditor={{
              selectedId: selectedLayerId,
              onSelect: setSelectedLayerId,
              onChange: (layers) => {
                setDesign((prev) => ({ ...prev, layers }));
                setDesignNotice(null);
              },
            }}
          />
        ) : (
          <div className="rounded-3xl border border-white/[0.12] bg-[#0D0D10] p-8 text-center text-xs text-white/55">
            Preview unavailable.
          </div>
        )}
        {designDirty && (
          <p className="px-1 text-xs text-[#FFB37A]">
            You have unsaved design changes. Customers still see the saved version.
          </p>
        )}
      </aside>
    </div>
  );
}
