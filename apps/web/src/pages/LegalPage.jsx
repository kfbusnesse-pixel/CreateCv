
import React from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';

const LegalPage = () => {
  const { t } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{`${t('legalTitle')} - CurriculAI`}</title>
      </Helmet>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-16 bg-muted/30">
          <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="bg-card rounded-2xl shadow-sm border p-8 md:p-12">
              <h1 className="text-3xl font-bold mb-6">{t('legalTitle')}</h1>
              <div className="prose prose-neutral max-w-none text-muted-foreground leading-relaxed space-y-4">
                <p>{t('legalBody')}</p>
                <h2 className="text-xl font-semibold text-foreground mt-8 mb-2">Éditeur du site</h2>
                <p>
                  <strong>Raison sociale :</strong> [À compléter — votre nom ou celui de la société]<br />
                  <strong>Forme juridique :</strong> [Auto-entrepreneur / SASU / SARL — à compléter]<br />
                  <strong>Adresse du siège :</strong> [À compléter]<br />
                  <strong>SIRET :</strong> [À compléter — obligatoire en France]<br />
                  <strong>Numéro TVA intracommunautaire :</strong> [Si applicable]<br />
                  <strong>Directeur de la publication :</strong> [À compléter]<br />
                  <strong>Email :</strong> support@cvgeneratorai.com
                </p>
                <h2 className="text-xl font-semibold text-foreground mt-8 mb-2">Hébergement</h2>
                <p>
                  Ce site est hébergé par <strong>Replit, Inc.</strong> — 251 Little Falls Drive, Wilmington,
                  Delaware 19808, États-Unis. Site web : <a href="https://replit.com" className="text-primary hover:underline">replit.com</a>.
                </p>
                <h2 className="text-xl font-semibold text-foreground mt-8 mb-2">Propriété intellectuelle</h2>
                <p>L'ensemble du contenu de ce site (textes, images, code) est protégé par le droit d'auteur. Toute reproduction sans autorisation est interdite.</p>
                <h2 className="text-xl font-semibold text-foreground mt-8 mb-2">Données personnelles</h2>
                <p>Conformément au RGPD, vous disposez d'un droit d'accès, de rectification et de suppression de vos données. Consultez notre <a href="/privacy" className="text-primary hover:underline">Politique de confidentialité</a>.</p>
                <h2 className="text-xl font-semibold text-foreground mt-8 mb-2">Cookies</h2>
                <p>Ce site utilise des cookies. Vous pouvez gérer vos préférences via la bannière de cookies présente sur le site.</p>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default LegalPage;
