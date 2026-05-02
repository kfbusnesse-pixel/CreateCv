
import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { Button } from '@/components/ui/button';
import { Lock } from 'lucide-react';

const SignInPage = () => {
  const { t } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{`${t('signIn')} - CV Generator AI`}</title>
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 flex items-center justify-center bg-muted/30">
          <div className="text-center max-w-md px-4">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Lock className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-3">{t('signInTitle')}</h1>
            <p className="text-muted-foreground text-lg mb-8">
              {t('signInSubtitle')}
            </p>
            <Link to="/">
              <Button variant="outline" size="lg">
                {t('signInBack')}
              </Button>
            </Link>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default SignInPage;
