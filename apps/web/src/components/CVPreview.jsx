
import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, FileText, Lock, ShieldCheck, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import html2pdf from 'html2pdf.js';

/* ─── Template style map ───────────────────────────────────────── */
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
    .cv-doc { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1e293b; }
    .cv-doc .cv-photo-wrap { float: right; margin: 0 0 1rem 1.5rem; }
    .cv-doc .cv-photo { width: 80px; height: 80px; border-radius: 6px; object-fit: cover; border: 1px solid #cbd5e1; }
    .cv-doc h1 { font-size: 1.8rem; font-weight: 800; margin-bottom: 0.15rem; color: #0f172a; letter-spacing: -0.02em; }
    .cv-doc h2 { font-size: 0.95rem; font-weight: 400; color: #64748b; margin-bottom: 1rem; }
    .cv-doc h3 { font-size: 0.78rem; font-weight: 700; color: #ffffff; background: #0f172a; display: inline-block; padding: 0.15rem 0.6rem; border-radius: 3px; margin-top: 1.25rem; margin-bottom: 0.5rem; clear: both; }
    .cv-doc p { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.4rem; }
    .cv-doc ul { list-style: none; padding-left: 0; margin-bottom: 0.5rem; }
    .cv-doc li { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.25rem; padding-left: 1rem; position: relative; }
    .cv-doc li::before { content: "▸"; position: absolute; left: 0; color: #0f172a; font-size: 0.75rem; top: 0.2rem; }
    .cv-doc strong { font-weight: 600; color: #0f172a; }
  `,
  premium: `
    .cv-doc { font-family: "Inter", "Segoe UI", system-ui, sans-serif; color: #1e293b; }
    .cv-doc .cv-photo-wrap { text-align: center; margin-bottom: 1rem; }
    .cv-doc .cv-photo { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 3px solid #fff; box-shadow: 0 0 0 3px #7c3aed; }
    .cv-doc h1 { font-size: 1.6rem; font-weight: 800; margin-bottom: 0.2rem; color: #0f172a; letter-spacing: -0.02em; }
    .cv-doc h2 { font-size: 1rem; font-weight: 500; color: #64748b; margin-bottom: 1.25rem; }
    .cv-doc h3 { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #ffffff; background: #7c3aed; display: inline-block; padding: 0.2rem 0.7rem; border-radius: 4px; margin-top: 1.25rem; margin-bottom: 0.6rem; }
    .cv-doc p { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.4rem; }
    .cv-doc ul { list-style: none; padding-left: 0; margin-bottom: 0.5rem; }
    .cv-doc li { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.25rem; padding-left: 1rem; position: relative; }
    .cv-doc li::before { content: "▸"; position: absolute; left: 0; color: #7c3aed; font-size: 0.75rem; top: 0.2rem; }
    .cv-doc strong { font-weight: 600; color: #0f172a; }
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

/* ─── Inject photo into HTML ───────────────────────────────────── */
function injectPhoto(html, photo, template) {
  if (!photo) return html;
  const photoHtml = `<div class="cv-photo-wrap"><img class="cv-photo" src="${photo}" alt="Profile photo" /></div>`;
  return photoHtml + html;
}

/* ─── Prevent copy/paste in protected preview ──────────────────── */
function blockCopy(e) { e.preventDefault(); }

/* ─── Component ─────────────────────────────────────────────────── */
const CVPreview = ({ cvContent, isGenerating, template = 'simple', photo = null, isPaid = false, onPay }) => {
  const { t } = useLanguage();
  const [isDownloading, setIsDownloading] = useState(false);
  const contentRef = useRef(null);

  const renderedContent = cvContent ? injectPhoto(cvContent, photo, template) : '';

  /* Block copy on protected mode */
  useEffect(() => {
    if (cvContent && !isPaid) {
      document.addEventListener('copy', blockCopy);
      document.addEventListener('cut', blockCopy);
      return () => {
        document.removeEventListener('copy', blockCopy);
        document.removeEventListener('cut', blockCopy);
      };
    }
  }, [cvContent, isPaid]);

  const handleDownload = async () => {
    if (!cvContent || !isPaid) return;
    setIsDownloading(true);
    try {
      const element = document.getElementById('cv-content');
      const opt = {
        margin: [0.75, 0.75, 0.75, 0.75],
        filename: 'cv-professionnel.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
      };
      await html2pdf().set(opt).from(element).save();
      toast.success(t('cvGenerated'));
    } catch (err) {
      console.error('PDF error:', err);
      toast.error('Failed to generate PDF');
    } finally {
      setIsDownloading(false);
    }
  };

  /* ── Loading state */
  if (isGenerating) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-40" />
        </div>
        <Separator />
        <div className="space-y-3">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  /* ── Empty state */
  if (!cvContent) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
          <FileText className="h-8 w-8 text-muted-foreground/50" />
        </div>
        <p className="text-base font-medium text-muted-foreground">{t('noCV')}</p>
        <p className="text-sm text-muted-foreground/70">{t('noCVSub')}</p>
      </div>
    );
  }

  const style = templateStyles[template] || templateStyles.simple;

  /* ── Protected mode */
  if (!isPaid) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">{t('previewProtected')}</h2>
            <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
              <Lock className="h-3 w-3" />
              {t('previewLockedLabel')}
            </span>
          </div>
        </div>

        <Separator />

        {/* Partially visible + blurred CV */}
        <div className="relative rounded-lg overflow-hidden border shadow-sm">
          {/* CV content — only top portion visible */}
          <div
            className="bg-white p-8"
            style={{
              userSelect: 'none',
              WebkitUserSelect: 'none',
              maxHeight: '380px',
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
            onContextMenu={(e) => e.preventDefault()}
            ref={contentRef}
          >
            <style>{style}</style>
            <div
              className="cv-doc"
              dangerouslySetInnerHTML={{ __html: renderedContent }}
            />
          </div>

          {/* Blur gradient overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, transparent 30%, rgba(255,255,255,0.7) 55%, rgba(255,255,255,0.97) 75%, #ffffff 100%)',
            }}
          />

          {/* Diagonal watermark */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
            style={{ top: '15%' }}
          >
            <div
              style={{
                transform: 'rotate(-30deg)',
                fontSize: '1.1rem',
                fontWeight: 800,
                color: 'rgba(220, 38, 38, 0.18)',
                whiteSpace: 'nowrap',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                userSelect: 'none',
                padding: '0.5rem 2rem',
                border: '2.5px solid rgba(220, 38, 38, 0.13)',
                borderRadius: '4px',
              }}
            >
              {t('previewWatermark')}
            </div>
          </div>
        </div>

        {/* Payment CTA */}
        <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-5 space-y-3">
          <p className="text-sm text-center text-foreground font-medium">
            {t('previewPayMsg')}
          </p>
          <Button
            onClick={onPay}
            size="lg"
            className="w-full gap-2 bg-primary hover:bg-primary/90"
          >
            <CreditCard className="h-4 w-4" />
            {t('payAndDownload')}
          </Button>
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              {t('paymentSecure')}
            </span>
            <span>·</span>
            <span>{t('paymentOneTime')}</span>
          </div>
        </div>
      </div>
    );
  }

  /* ── Paid / full CV */
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{t('previewTitle')}</h2>
        <Button
          onClick={handleDownload}
          disabled={isDownloading}
          size="sm"
          className="gap-2 active:scale-[0.98] transition-all"
        >
          <Download className="h-4 w-4" />
          {isDownloading ? t('downloading') : t('downloadButton')}
        </Button>
      </div>

      <Separator />

      <div
        id="cv-content"
        className="bg-white text-gray-900 p-8 rounded-lg shadow-sm border min-h-[700px] overflow-hidden"
      >
        <style>{style}</style>
        <div
          className="cv-doc"
          dangerouslySetInnerHTML={{ __html: renderedContent }}
        />
      </div>
    </div>
  );
};

export default CVPreview;
