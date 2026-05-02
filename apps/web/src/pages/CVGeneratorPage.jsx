
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import CVForm from '@/components/CVForm.jsx';
import CVPreview from '@/components/CVPreview.jsx';
import LoadingSpinner from '@/components/LoadingSpinner.jsx';
import TemplateSelector from '@/components/TemplateSelector.jsx';

const CVGeneratorPage = () => {
  const { t } = useLanguage();
  const [cvContent, setCvContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('classic');
  const [photo, setPhoto] = useState(null);

  return (
    <>
      <Helmet>
        <title>{`${t('generator')} - CV Generator AI`}</title>
        <meta
          name="description"
          content="Generate your professional CV with AI. Fill in your information and get a professionally formatted resume in seconds."
        />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 bg-muted/30">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-6">
              <TemplateSelector
                selected={selectedTemplate}
                onChange={setSelectedTemplate}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-card rounded-2xl shadow-sm border p-6 lg:p-8">
                <CVForm
                  onCVGenerated={setCvContent}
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
