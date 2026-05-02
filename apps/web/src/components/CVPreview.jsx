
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
        margin: 1,
        filename: 'professional-cv.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
      };

      await html2pdf().set(opt).from(element).save();
      toast.success('CV downloaded successfully');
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
        className="bg-white text-gray-900 p-8 rounded-lg shadow-sm border min-h-[800px]"
        style={{ fontFamily: 'Georgia, serif' }}
      >
        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap leading-relaxed">
            {cvContent}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVPreview;
