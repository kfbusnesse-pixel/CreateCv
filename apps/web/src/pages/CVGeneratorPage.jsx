
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import CVForm from '@/components/CVForm.jsx';
import CVPreview from '@/components/CVPreview.jsx';
import LoadingSpinner from '@/components/LoadingSpinner.jsx';
import TemplateSelector from '@/components/TemplateSelector.jsx';
import { toast } from 'sonner';

const TEMPLATE_PRICES = {
  simple: '4.99',
  professional: '7.99',
  premium: '9.99',
  'premium-cover': '12.99',
};

const CVGeneratorPage = () => {
  const { t } = useLanguage();
  const [cvContent, setCvContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('simple');
  const [photo, setPhoto] = useState(null);
  const [isPaid, setIsPaid] = useState(false);

  const handleCVGenerated = (content) => {
    setCvContent(content);
    setIsPaid(false);
  };

  const handleTemplateChange = (tmpl) => {
    setSelectedTemplate(tmpl);
    if (cvContent) setIsPaid(false);
  };

  const handlePay = () => {
    toast.info('Stripe integration coming soon — payment not yet active.', {
      description: 'For now, click below to simulate a paid unlock.',
      action: {
        label: 'Unlock (demo)',
        onClick: () => setIsPaid(true),
      },
      duration: 8000,
    });
  };

  return (
    <>
      <Helmet>
        <title>{`${t('generator')} - CV Generator AI`}</title>
        <meta
          name="description"
          content="Générez votre CV professionnel avec l'IA. Remplissez vos informations et obtenez un CV formaté en quelques secondes."
        />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 bg-muted/30">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-6">
              <TemplateSelector
                selected={selectedTemplate}
                onChange={handleTemplateChange}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-card rounded-2xl shadow-sm border p-6 lg:p-8">
                <CVForm
                  onCVGenerated={handleCVGenerated}
                  onPhotoChange={setPhoto}
                  isGenerating={isGenerating}
                  setIsGenerating={setIsGenerating}
                  template={selectedTemplate}
                />
              </div>

              <div className="bg-card rounded-2xl shadow-sm border p-6 lg:p-8">
                {isGenerating ? (
                  <LoadingSpinner message={t('generatingCV')} />
                ) : (
                  <CVPreview
                    cvContent={cvContent}
                    isGenerating={isGenerating}
                    template={selectedTemplate}
                    photo={photo}
                    isPaid={isPaid}
                    onPay={handlePay}
                  />
                )}
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default CVGeneratorPage;
