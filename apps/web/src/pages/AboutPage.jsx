
import React from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { Sparkles, Globe, FileDown, Zap } from 'lucide-react';

const AboutPage = () => {
  const { t } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{`${t('about')} - CV Generator AI`}</title>
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 bg-muted/30">
          <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
            <h1 className="text-4xl font-bold mb-6">{t('aboutTitle')}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-12">
              {t('aboutBody')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { icon: Sparkles, title: t('feature1Title'), desc: t('feature1Desc') },
                { icon: Globe, title: t('feature2Title'), desc: t('feature2Desc') },
                { icon: FileDown, title: t('feature3Title'), desc: t('feature3Desc') },
                { icon: Zap, title: t('feature4Title'), desc: t('feature4Desc') },
              ].map(({ icon: Icon, title, desc }, i) => (
                <div key={i} className="bg-card rounded-xl p-5 shadow-sm border flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{title}</h3>
                    <p className="text-sm text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default AboutPage;
