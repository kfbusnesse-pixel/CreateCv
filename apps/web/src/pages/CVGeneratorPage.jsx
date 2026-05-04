
import React, { useState, useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import CVForm from '@/components/CVForm.jsx';
import CVPreview from '@/components/CVPreview.jsx';
import LoadingSpinner from '@/components/LoadingSpinner.jsx';
import TemplateSelector from '@/components/TemplateSelector.jsx';
import { toast } from 'sonner';

const CVGeneratorPage = () => {
  const { t } = useLanguage();
  const [cvContent, setCvContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('simple');
  const [photo, setPhoto] = useState(null);
  // In dev (preview), bypass payment so the CV can be downloaded freely.
  // In production (published build), this is false and Stripe payment is required.
  const DEV_BYPASS_PAYMENT = import.meta.env.DEV;
  const [isPaid, setIsPaid] = useState(DEV_BYPASS_PAYMENT);
  const [paidSessionId, setPaidSessionId] = useState(null);

  const formRef = useRef(null);

  // Restore a previously paid CV when coming back from Stripe success page
  useEffect(() => {
    try {
      const raw = localStorage.getItem('curriculai_paidCV');
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.cvContent) {
        // Strip any markdown fences that may have been saved before the fix
        const clean = saved.cvContent
          .trim()
          .replace(/^```[\w]*\s*/i, '')
          .replace(/\s*```\s*$/i, '')
          .trim();
        // Delete immediately — this entry is a one-time bridge from Stripe back
        // to the generator. Keeping it would let users bypass payment on future visits.
        localStorage.removeItem('curriculai_paidCV');
        setCvContent(clean);
        setSelectedTemplate(saved.template || 'simple');
        setPhoto(saved.photo || null);
        setIsPaid(true);
        setPaidSessionId(saved.sessionId || null);
        toast.success(t('paidCVRestored'));
      }
    } catch {
      // ignore corrupted storage
    }
  }, []);

  const handleCVGenerated = (content) => {
    // Strip any markdown code fences the model may have included despite instructions
    const clean = content
      .trim()
      .replace(/^```[\w]*\s*/i, '')
      .replace(/\s*```\s*$/i, '')
      .trim();
    setCvContent(clean);
    setIsPaid(DEV_BYPASS_PAYMENT);
    // Scroll to preview on mobile after generation
    if (window.innerWidth < 1024) {
      setTimeout(() => {
        document.getElementById('cv-preview-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const handleTemplateChange = (tmpl) => {
    setSelectedTemplate(tmpl);
    if (cvContent) setIsPaid(DEV_BYPASS_PAYMENT);
  };

  const handlePay = async () => {
    try {
      // Persist current CV so we can restore it after the Stripe redirect
      try {
        localStorage.setItem(
          'curriculai_pendingCV',
          JSON.stringify({
            cvContent,
            template: selectedTemplate,
            photo,
            ts: Date.now(),
          })
        );
      } catch {
        // storage may be unavailable (private mode); checkout can still proceed
      }

      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateKey: selectedTemplate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout failed');
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message || 'Could not start checkout. Please try again.');
    }
  };

  // Scroll back to the form and highlight it
  const handleEdit = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Brief highlight flash
    formRef.current?.classList.add('ring-2', 'ring-primary', 'ring-offset-2');
    setTimeout(() => {
      formRef.current?.classList.remove('ring-2', 'ring-primary', 'ring-offset-2');
    }, 1800);
  };

  return (
    <>
      <Helmet>
        <title>{`${t('generator')} - CurriculAI`}</title>
        <meta
          name="description"
          content="Générez votre CV professionnel avec l'IA. Remplissez vos informations et obtenez un CV formaté en quelques secondes."
        />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 bg-muted/30">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">

            {/* Template selector */}
            <div className="mb-6">
              <TemplateSelector selected={selectedTemplate} onChange={handleTemplateChange} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

              {/* ── Form panel ── */}
              <div
                ref={formRef}
                className="bg-card rounded-2xl shadow-sm border p-6 lg:p-8 transition-all duration-300 scroll-mt-6"
              >
                <CVForm
                  onCVGenerated={handleCVGenerated}
                  onPhotoChange={setPhoto}
                  isGenerating={isGenerating}
                  setIsGenerating={setIsGenerating}
                  template={selectedTemplate}
                />
              </div>

              {/* ── Preview panel ── */}
              <div
                id="cv-preview-section"
                className="bg-card rounded-2xl shadow-sm border p-6 lg:p-8 scroll-mt-6 lg:sticky lg:top-6"
              >
                {isGenerating ? (
                  <LoadingSpinner message={t('generatingCV')} />
                ) : (
                  <CVPreview
                    cvContent={cvContent}
                    isGenerating={isGenerating}
                    template={selectedTemplate}
                    photo={photo}
                    isPaid={isPaid}
                    paidSessionId={paidSessionId}
                    onPay={handlePay}
                    onEdit={cvContent ? handleEdit : null}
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
