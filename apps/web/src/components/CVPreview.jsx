
import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, FileText, ShieldCheck, CreditCard, Pencil, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import html2pdf from 'html2pdf.js';

/* ─── Template styles ──────────────────────────────────────────── */
const templateStyles = {
  simple: `
    .cv-doc { font-family: Georgia, "Times New Roman", serif; color: #1a202c; }
    .cv-doc .cv-photo-wrap { float: right; margin: 0 0 1rem 1.5rem; }
    .cv-doc .cv-photo { width: 90px; height: 90px; border-radius: 50%; object-fit: cover; border: 3px solid #bee3f8; }
    .cv-doc h1 { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.2rem; color: #1a202c; }
    .cv-doc h2 { font-size: 1.05rem; font-weight: 400; color: #4a5568; margin-bottom: 1rem; }
    .cv-doc h3 { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #2b6cb0; border-bottom: 1.5px solid #bee3f8; padding-bottom: 0.2rem; margin-top: 1.25rem; margin-bottom: 0.5rem; clear: both; }
    .cv-doc p { font-size: 0.88rem; line-height: 1.65; color: #2d3748; margin-bottom: 0.35rem; }
    .cv-doc ul { list-style-type: disc; padding-left: 1.25rem; margin-bottom: 0.5rem; }
    .cv-doc li { font-size: 0.88rem; line-height: 1.65; color: #2d3748; margin-bottom: 0.2rem; }
    .cv-doc strong { font-weight: 600; color: #1a202c; }
  `,
  professional: `
    .cv-doc { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1e293b; margin: -2rem -2rem 0 -2rem; }
    .cv-doc .cv-header { background: #0f172a; color: #ffffff; padding: 1.75rem 2rem; display: flex; align-items: center; gap: 1.25rem; }
    .cv-doc .cv-header .cv-photo-wrap { margin: 0; flex-shrink: 0; }
    .cv-doc .cv-header .cv-photo { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; border: 2px solid #334155; }
    .cv-doc .cv-header .cv-header-text { flex: 1; min-width: 0; }
    .cv-doc .cv-header h1 { font-size: 1.7rem; font-weight: 800; margin: 0 0 0.15rem 0; color: #ffffff; letter-spacing: -0.02em; }
    .cv-doc .cv-header h2 { font-size: 0.95rem; font-weight: 400; color: #cbd5e1; margin: 0 0 0.35rem 0; }
    .cv-doc .cv-header p { font-size: 0.78rem; color: #94a3b8; margin: 0; line-height: 1.4; }
    .cv-doc .cv-body { padding: 1.5rem 2rem 2rem 2rem; background: #ffffff; }
    .cv-doc .cv-body h3 { font-size: 0.85rem; font-weight: 700; color: #334155; margin-top: 1.25rem; margin-bottom: 0.5rem; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 0.25rem; text-transform: uppercase; letter-spacing: 0.04em; }
    .cv-doc .cv-body p { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.4rem; }
    .cv-doc .cv-body ul { list-style: none; padding-left: 0; margin-bottom: 0.5rem; }
    .cv-doc .cv-body li { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.25rem; padding-left: 1rem; position: relative; }
    .cv-doc .cv-body li::before { content: "▸"; position: absolute; left: 0; color: #0f172a; font-size: 0.75rem; top: 0.2rem; }
    .cv-doc .cv-body strong { font-weight: 600; color: #0f172a; }
  `,
  premium: `
    .cv-doc { font-family: "Inter", "Segoe UI", system-ui, sans-serif; color: #1e293b; display: grid; grid-template-columns: 33% 1fr; gap: 0; margin: -2rem; min-height: calc(100% + 4rem); }
    .cv-doc .cv-sidebar { background: #5b21b6; color: #ede9fe; padding: 1.75rem 1.25rem; }
    .cv-doc .cv-sidebar .cv-photo-wrap { text-align: center; margin: 0 0 1rem 0; }
    .cv-doc .cv-sidebar .cv-photo { width: 90px; height: 90px; border-radius: 50%; object-fit: cover; border: 3px solid #ede9fe; box-shadow: 0 0 0 2px #7c3aed; }
    .cv-doc .cv-sidebar h3 { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #ddd6fe; margin-top: 1.25rem; margin-bottom: 0.5rem; border-bottom: 1px solid #7c3aed; padding-bottom: 0.25rem; }
    .cv-doc .cv-sidebar p { font-size: 0.78rem; line-height: 1.55; color: #ede9fe; margin-bottom: 0.35rem; word-break: break-word; }
    .cv-doc .cv-sidebar ul { list-style: none; padding-left: 0; margin-bottom: 0.5rem; }
    .cv-doc .cv-sidebar li { font-size: 0.78rem; line-height: 1.55; color: #ede9fe; margin-bottom: 0.25rem; }
    .cv-doc .cv-sidebar strong { color: #ffffff; font-weight: 600; }
    .cv-doc .cv-main { padding: 1.75rem 1.5rem; background: #ffffff; }
    .cv-doc .cv-main h1 { font-size: 1.6rem; font-weight: 800; margin-bottom: 0.2rem; color: #0f172a; letter-spacing: -0.02em; }
    .cv-doc .cv-main h2 { font-size: 1rem; font-weight: 500; color: #7c3aed; margin-bottom: 1.25rem; }
    .cv-doc .cv-main h3 { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #5b21b6; margin-top: 1.25rem; margin-bottom: 0.5rem; border-bottom: 2px solid #ddd6fe; padding-bottom: 0.25rem; }
    .cv-doc .cv-main p { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.4rem; }
    .cv-doc .cv-main ul { list-style: none; padding-left: 0; margin-bottom: 0.5rem; }
    .cv-doc .cv-main li { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.25rem; padding-left: 1rem; position: relative; }
    .cv-doc .cv-main li::before { content: "▸"; position: absolute; left: 0; color: #7c3aed; font-size: 0.75rem; top: 0.2rem; }
    .cv-doc .cv-main strong { font-weight: 600; color: #0f172a; }
  `,
  'premium-cover': `
    .cv-doc { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #111827; }
    .cv-doc .cv-photo-wrap { float: right; margin: 0 0 0.75rem 1.5rem; }
    .cv-doc .cv-photo { width: 78px; height: 78px; border-radius: 50%; object-fit: cover; border: 3px solid #d1fae5; box-shadow: 0 0 0 2px #059669; }
    .cv-doc h1 { font-size: 1.8rem; font-weight: 700; margin-bottom: 0.15rem; color: #111827; letter-spacing: -0.03em; }
    .cv-doc h2 { font-size: 0.95rem; font-weight: 400; color: #6b7280; margin-bottom: 1rem; }
    .cv-doc h3 { font-size: 0.82rem; font-weight: 600; color: #059669; margin-top: 1.25rem; margin-bottom: 0.4rem; clear: both; border-bottom: 1.5px solid #d1fae5; padding-bottom: 0.2rem; }
    .cv-doc p { font-size: 0.875rem; line-height: 1.65; color: #4b5563; margin-bottom: 0.35rem; }
    .cv-doc ul { list-style: none; padding-left: 0; margin-bottom: 0.5rem; }
    .cv-doc li { font-size: 0.875rem; line-height: 1.65; color: #4b5563; margin-bottom: 0.2rem; padding-left: 0.75rem; border-left: 2px solid #6ee7b7; }
    .cv-doc strong { font-weight: 600; color: #111827; }
  `,
};

function injectPhoto(html, photo, template) {
  if (!photo) return html;
  const photoTag = `<div class="cv-photo-wrap"><img class="cv-photo" src="${photo}" alt="Profile photo" /></div>`;
  // Premium (sidebar layout): photo at top of sidebar
  if (template === 'premium' && /<div class="cv-sidebar">/i.test(html)) {
    return html.replace(/<div class="cv-sidebar">/i, `<div class="cv-sidebar">${photoTag}`);
  }
  // Professional (dark header layout): photo inside the header
  if (template === 'professional' && /<div class="cv-header">/i.test(html)) {
    return html.replace(/<div class="cv-header">/i, `<div class="cv-header">${photoTag}`);
  }
  return photoTag + html;
}

/* ─── Component ─────────────────────────────────────────────────── */
const CVPreview = ({ cvContent, isGenerating, template = 'simple', photo = null, isPaid = false, paidSessionId = null, onPay, onEdit }) => {
  const { t } = useLanguage();
  const [isDownloading, setIsDownloading] = useState(false);

  const renderedContent = cvContent ? injectPhoto(cvContent, photo, template) : '';
  const style = templateStyles[template] || templateStyles.simple;

  /* ── Loading */
  if (isGenerating) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-9 w-36" />
        </div>
        <div className="space-y-3 pt-2">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );
  }

  /* ── Empty */
  if (!cvContent) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
          <FileText className="h-8 w-8 text-muted-foreground/40" />
        </div>
        <p className="text-base font-medium text-muted-foreground">{t('noCV')}</p>
        <p className="text-sm text-muted-foreground/70">{t('noCVSub')}</p>
      </div>
    );
  }

  /* ── Download handler (paid only) — captures the Stripe payment first */
  const handleDownload = async () => {
    if (!isPaid) return;
    setIsDownloading(true);
    try {
      // Capture the previously-authorized payment before delivering the PDF
      if (paidSessionId) {
        const capRes = await fetch(`/api/stripe/capture/${paidSessionId}`, { method: 'POST' });
        const capData = await capRes.json().catch(() => ({}));
        if (!capRes.ok || (capData.status !== 'succeeded')) {
          toast.error(capData.error || 'Payment could not be charged. Please contact support.');
          setIsDownloading(false);
          return;
        }
      }

      const element = document.getElementById('cv-content-print');
      await html2pdf().set({
        margin: [0.75, 0.75, 0.75, 0.75],
        filename: 'cv-professionnel.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          // Inject the template <style> tag into the cloned document's <head>
          // so html2canvas reliably applies the template-specific CSS.
          onclone: (clonedDoc) => {
            const styleEl = clonedDoc.createElement('style');
            styleEl.textContent = style;
            clonedDoc.head.appendChild(styleEl);
            // Remove copy-protection styles in the export
            const node = clonedDoc.getElementById('cv-content-print');
            if (node) {
              node.style.userSelect = 'auto';
              node.style.WebkitUserSelect = 'auto';
            }
          },
        },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
      }).from(element).save();
      toast.success(t('cvGenerated'));
    } catch {
      toast.error('Failed to generate PDF');
    } finally {
      setIsDownloading(false);
    }
  };

  /* ── Full CV view (paid or unpaid — always readable) */
  return (
    <div className="space-y-4">

      {/* ── Action bar ── */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">{t('previewTitle')}</h2>
          {isPaid && (
            <span className="flex items-center gap-1 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
              <CheckCircle2 className="h-3 w-3" />
              {t('paymentOneTime')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Modify button — always visible */}
          {onEdit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onEdit}
              className="gap-1.5 text-xs"
            >
              <Pencil className="h-3.5 w-3.5" />
              {t('editCV') || 'Modifier'}
            </Button>
          )}

          {/* Download (paid) or Pay */}
          {isPaid ? (
            <Button
              onClick={handleDownload}
              disabled={isDownloading}
              size="sm"
              className="gap-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              {isDownloading ? t('downloading') : t('downloadButton')}
            </Button>
          ) : (
            <Button
              onClick={onPay}
              size="sm"
              className="gap-1.5 text-xs bg-primary hover:bg-primary/90"
            >
              <CreditCard className="h-3.5 w-3.5" />
              {t('payAndDownload')}
            </Button>
          )}
        </div>
      </div>

      {/* ── Full CV — always readable ── */}
      <div
        id="cv-content-print"
        className="bg-white text-gray-900 p-8 rounded-xl shadow-sm border min-h-[600px] overflow-hidden"
        style={{ userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}
        onCopy={(e) => e.preventDefault()}
        onCut={(e) => e.preventDefault()}
        onContextMenu={(e) => !isPaid && e.preventDefault()}
      >
        <style>{style}</style>
        <div className="cv-doc" dangerouslySetInnerHTML={{ __html: renderedContent }} />
      </div>

      {/* ── Payment CTA strip (unpaid only) ── */}
      {!isPaid && (
        <div className="rounded-xl border border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10 p-4 flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 text-center sm:text-left">
            <p className="text-sm font-semibold text-foreground">{t('previewPayMsg')}</p>
            <div className="flex items-center justify-center sm:justify-start gap-3 mt-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                {t('paymentSecure')}
              </span>
              <span>·</span>
              <span>{t('paymentOneTime')}</span>
            </div>
          </div>
          <Button
            onClick={onPay}
            className="gap-2 bg-primary hover:bg-primary/90 flex-shrink-0 w-full sm:w-auto"
          >
            <CreditCard className="h-4 w-4" />
            {t('payAndDownload')}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CVPreview;
