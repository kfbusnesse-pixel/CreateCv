
import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, FileText } from 'lucide-react';
import { toast } from 'sonner';
import html2pdf from 'html2pdf.js';

const CVPreview = ({ cvContent, isGenerating }) => {
  const { t } = useLanguage();
  const [isDownloading, setIsDownloading] = useState(false);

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
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!cvContent) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <FileText className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <p className="text-lg text-muted-foreground">{t('noCV')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">{t('previewTitle')}</h2>
        <Button
          onClick={handleDownload}
          disabled={isDownloading}
          className="transition-all duration-200 active:scale-[0.98]"
        >
          <Download className="h-4 w-4 mr-2" />
          {isDownloading ? t('downloading') : t('downloadButton')}
        </Button>
      </div>

      <Separator />

      <div
        id="cv-content"
        className="bg-white text-gray-900 p-8 rounded-lg shadow-sm border min-h-[800px] cv-document"
        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
      >
        <style>{`
          .cv-document h1 {
            font-size: 1.75rem;
            font-weight: 700;
            margin-bottom: 0.25rem;
            color: #1a202c;
          }
          .cv-document h2 {
            font-size: 1.1rem;
            font-weight: 500;
            color: #4a5568;
            margin-bottom: 1rem;
          }
          .cv-document h3 {
            font-size: 1rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #2b6cb0;
            border-bottom: 1.5px solid #bee3f8;
            padding-bottom: 0.25rem;
            margin-top: 1.25rem;
            margin-bottom: 0.5rem;
          }
          .cv-document p {
            font-size: 0.9rem;
            line-height: 1.6;
            color: #2d3748;
            margin-bottom: 0.4rem;
            max-width: none;
          }
          .cv-document ul {
            list-style-type: disc;
            padding-left: 1.25rem;
            margin-bottom: 0.5rem;
          }
          .cv-document li {
            font-size: 0.9rem;
            line-height: 1.6;
            color: #2d3748;
            margin-bottom: 0.2rem;
          }
          .cv-document strong {
            font-weight: 600;
            color: #1a202c;
          }
        `}</style>
        <div
          className="cv-document"
          dangerouslySetInnerHTML={{ __html: cvContent }}
        />
      </div>
    </div>
  );
};

export default CVPreview;
