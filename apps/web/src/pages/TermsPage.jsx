
import React from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { ScrollText } from 'lucide-react';

const TermsPage = () => {
  const { t } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{`${t('terms')} - CurriculAI`}</title>
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 bg-muted/30">
          <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
            <div className="flex items-center gap-3 mb-6">
              <ScrollText className="h-8 w-8 text-primary" />
              <h1 className="text-4xl font-bold">{t('termsTitle')}</h1>
            </div>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {t('termsBody')}
            </p>

            <div className="space-y-6 bg-card rounded-xl p-6 border shadow-sm">
              <div>
                <h2 className="text-lg font-semibold mb-2">1. Objet du service</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  CurriculAI est un service en ligne qui permet de générer des CV au format PDF à partir des informations
                  fournies par l'utilisateur, à l'aide de modèles de langage (intelligence artificielle).
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-2">2. Tarifs et paiement</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  L'accès au téléchargement du CV est conditionné au paiement d'un montant unique correspondant au modèle
                  choisi (de 4,99 € à 12,99 € TTC). Le paiement est traité de manière sécurisée par Stripe. Aucun
                  abonnement, aucun renouvellement automatique.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-2">3. Droit de rétractation — contenu numérique</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Conformément à l'article L221-28 13° du Code de la consommation français, le droit de rétractation
                  de 14 jours <strong>ne s'applique pas</strong> à la fourniture d'un contenu numérique non fourni sur un
                  support matériel dont l'exécution a commencé après accord préalable exprès du consommateur. En validant
                  votre paiement, vous demandez expressément la livraison immédiate du CV généré et renoncez à votre droit
                  de rétractation. Aucun remboursement ne pourra être exigé après téléchargement du CV.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-2">4. Remboursement</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  En cas d'échec technique imputable à CurriculAI empêchant la génération ou le téléchargement du CV
                  payé, l'utilisateur peut demander un remboursement intégral en écrivant à
                  <strong> support@cvgeneratorai.com </strong> dans un délai de 7 jours après l'achat, en joignant la
                  preuve de paiement. Le remboursement est effectué sous 14 jours via le moyen de paiement initial.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-2">5. Utilisation acceptable</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Vous pouvez utiliser CurriculAI pour créer des CV pour vous-même ou pour des personnes qui vous ont
                  donné leur consentement. Toute utilisation illégale, frauduleuse ou trompeuse (fausse identité, contenu
                  diffamatoire, etc.) est strictement interdite et entraînera la suspension du service sans remboursement.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-2">6. Avertissement sur le contenu généré par IA</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Les CV générés par notre IA sont des suggestions et points de départ. Nous ne garantissons aucun
                  résultat en matière d'embauche. Il est de votre responsabilité de relire, vérifier et corriger le
                  contenu avant utilisation.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-2">7. Limitation de responsabilité</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  CurriculAI est fourni « en l'état », sans garantie d'aucune sorte. Notre responsabilité ne saurait être
                  engagée pour tout dommage indirect lié à l'utilisation du service. Notre responsabilité totale est en
                  tout état de cause limitée au montant payé pour le CV concerné.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-2">8. Droit applicable</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Les présentes conditions sont soumises au droit français. Tout litige sera porté devant les tribunaux
                  compétents du ressort du siège de l'éditeur, sauf disposition impérative contraire.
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

export default TermsPage;
