
import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, FileText } from 'lucide-react';
import { toast } from 'sonner';
import html2pdf from 'html2pdf.js';

const templateStyles = {
  classic: `
    .cv-doc { font-family: Georgia, "Times New Roman", serif; color: #1a202c; }
    .cv-doc .cv-photo-wrap { float: right; margin: 0 0 1rem 1.5rem; }
    .cv-doc .cv-photo { width: 90px; height: 90px; border-radius: 50%; object-fit: cover;
      border: 3px solid #bee3f8; }
    .cv-doc h1 { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.2rem; color: #1a202c; }
    .cv-doc h2 { font-size: 1.05rem; font-weight: 400; color: #4a5568; margin-bottom: 1rem; }
    .cv-doc h3 { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em;
      color: #2b6cb0; border-bottom: 1.5px solid #bee3f8; padding-bottom: 0.2rem;
      margin-top: 1.25rem; margin-bottom: 0.5rem; clear: both; }
    .cv-doc p { font-size: 0.88rem; line-height: 1.65; color: #2d3748; margin-bottom: 0.35rem; }
    .cv-doc ul { list-style-type: disc; padding-left: 1.25rem; margin-bottom: 0.5rem; }
    .cv-doc li { font-size: 0.88rem; line-height: 1.65; color: #2d3748; margin-bottom: 0.2rem; }
    .cv-doc strong { font-weight: 600; color: #1a202c; }
  `,
  modern: `
    .cv-doc { font-family: "Inter", "Segoe UI", system-ui, sans-serif; color: #1e293b; }
    .cv-doc .cv-photo-wrap { text-align: center; margin-bottom: 1rem; }
    .cv-doc .cv-photo { width: 80px; height: 80px; border-radius: 50%; object-fit: cover;
      border: 3px solid #fff; box-shadow: 0 0 0 3px #3b82f6; }
    .cv-doc h1 { font-size: 1.6rem; font-weight: 800; margin-bottom: 0.2rem; color: #0f172a;
      letter-spacing: -0.02em; }
    .cv-doc h2 { font-size: 1rem; font-weight: 500; color: #64748b; margin-bottom: 1.25rem; }
    .cv-doc h3 { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em;
      color: #ffffff; background: #1e293b; display: inline-block;
      padding: 0.2rem 0.7rem; border-radius: 4px;
      margin-top: 1.25rem; margin-bottom: 0.6rem; }
    .cv-doc p { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.4rem; }
    .cv-doc ul { list-style: none; padding-left: 0; margin-bottom: 0.5rem; }
    .cv-doc li { font-size: 0.875rem; line-height: 1.7; color: #334155; margin-bottom: 0.25rem;
      padding-left: 1rem; position: relative; }
    .cv-doc li::before { content: "▸"; position: absolute; left: 0; color: #3b82f6; font-size: 0.75rem; top: 0.2rem; }
    .cv-doc strong { font-weight: 600; color: #0f172a; }
  `,
  minimal: `
    .cv-doc { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #111827; }
    .cv-doc .cv-photo-wrap { float: right; margin: 0 0 0.75rem 1.5rem; }
    .cv-doc .cv-photo { width: 72px; height: 72px; border-radius: 8px; object-fit: cover;
      border: 1px solid #e5e7eb; }
    .cv-doc h1 { font-size: 1.8rem; font-weight: 700; margin-bottom: 0.15rem; color: #111827;
      letter-spacing: -0.03em; }
    .cv-doc h2 { font-size: 0.95rem; font-weight: 400; color: #6b7280; margin-bottom: 1rem; }
    .cv-doc h3 { font-size: 0.82rem; font-weight: 600; color: #374151;
      margin-top: 1.25rem; margin-bottom: 0.4rem; clear: both;
      border-bottom: 1px solid #e5e7eb; padding-bottom: 0.2rem; }
    .cv-doc p { font-size: 0.875rem; line-height: 1.65; color: #4b5563; margin-bottom: 0.35rem; }
    .cv-doc ul { list-style-type: none; padding-left: 0; margin-bottom: 0.5rem; }
    .cv-doc li { font-size: 0.875rem; line-height: 1.65; color: #4b5563;
      margin-bottom: 0.2rem; padding-left: 0.75rem;
      border-left: 2px solid #d1d5db; }
    .cv-doc strong { font-weight: 600; color: #111827; }
  `,
};

function injectPhoto(html, photo, template) {
  if (!photo) return html;

  let photoHtml = '';

  if (template === 'modern') {
    photoHtml = `<div class="cv-photo-wrap"><img class="cv-photo" src="${photo}" alt="Profile photo" /></div>`;
    return photoHtml + html;
  }

  photoHtml = `<div class="cv-photo-wrap"><img class="cv-photo" src="${photo}" alt="Profile photo" /></div>`;
  return photoHtml + html;
}

const CVPreview = ({ cvContent, isGenerating, template = 'classic', photo = null }) => {
  const { t } = useLanguage();
  const [isDownloading, setIsDownloading] = useState(false);

  const renderedContent = cvContent ? injectPhoto(cvContent, photo, template) : '';

  const handleDownload = async () => {
    if (!cvContent) {
      toast.error('No CV to download');
      return;
    }
    setIsDownloading(true);
    try {
      const element = document.getElementById('cv-content');
      const opt = {
        margin: [0.75, 0.75, 0.75, 0.75],
        filename: 'professional-cv.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
      };
      await html2pdf().set(opt).from(element).save();
      toast.success(t('cvGenerated'));
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-40" />
        </div>
        <Separator />
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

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

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{t('previewTitle')}</h2>
        <Button
          onClick={handleDownload}
          disabled={isDownloading}
          size="sm"
          className="gap-2 transition-all duration-200 active:scale-[0.98]"
        >
          <Download className="h-4 w-4" />
          {isDownloading ? t('downloading') : t('downloadButton')}
        </Button>
      </div>

      <Separator />

      <div
        id="cv-content"
        className="bg-white text-gray-900 p-8 rounded-lg shadow-sm border min-h-[700px] cv-doc overflow-hidden"
      >
        <style>{templateStyles[template] || templateStyles.classic}</style>
        <div
          className="cv-doc"
          dangerouslySetInnerHTML={{ __html: renderedContent }}
        />
      </div>
    </div>
  );
};

export default CVPreview;
