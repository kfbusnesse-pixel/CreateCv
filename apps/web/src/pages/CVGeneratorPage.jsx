
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import CVForm from '@/components/CVForm.jsx';
import CVPreview from '@/components/CVPreview.jsx';
import LoadingSpinner from '@/components/LoadingSpinner.jsx';

const CVGeneratorPage = () => {
  const { t } = useLanguage();
  const [cvContent, setCvContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleCVGenerated = (content) => {
    setCvContent(content);
  };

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
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-card rounded-2xl shadow-lg p-6 lg:p-8">
                <CVForm
                  onCVGenerated={handleCVGenerated}
                  isGenerating={isGenerating}
                  setIsGenerating={setIsGenerating}
                />
              </div>

              <div className="bg-card rounded-2xl shadow-lg p-6 lg:p-8">
                {isGenerating ? (
                  <LoadingSpinner message={t('generatingCV')} />
                ) : (
                  <CVPreview cvContent={cvContent} isGenerating={isGenerating} />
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
