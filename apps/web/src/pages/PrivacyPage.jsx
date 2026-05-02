
import React from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { ShieldCheck } from 'lucide-react';

const PrivacyPage = () => {
  const { t } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{`${t('privacy')} - CV Generator AI`}</title>
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 bg-muted/30">
          <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
            <div className="flex items-center gap-3 mb-6">
              <ShieldCheck className="h-8 w-8 text-primary" />
              <h1 className="text-4xl font-bold">{t('privacyTitle')}</h1>
            </div>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {t('privacyBody')}
            </p>

            <div className="space-y-6 bg-card rounded-xl p-6 border shadow-sm">
              <div>
                <h2 className="text-lg font-semibold mb-2">Data Collection</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We only collect the information you voluntarily provide in the CV form (name, job title, experience, skills, education, and languages). This data is transmitted to our AI service to generate your CV and is not stored beyond your session.
                </p>
              </div>
              <div>
                <h2 className="text-lg font-semibold mb-2">Third-Party Services</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We use OpenAI's API to generate CV content. Your data is processed according to OpenAI's privacy policy. We do not share your personal information with any other third parties.
                </p>
              </div>
              <div>
                <h2 className="text-lg font-semibold mb-2">Cookies</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We use local storage to remember your language preference. No tracking cookies or analytics are used.
                </p>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PrivacyPage;
