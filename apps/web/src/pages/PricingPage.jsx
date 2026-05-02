
import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Check, Sparkles, Zap } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';

const PricingPage = () => {
  const { t } = useLanguage();

  const freeFeatures = [
    t('freeFeature1'),
    t('freeFeature2'),
    t('freeFeature3'),
    t('freeFeature4'),
    t('freeFeature5'),
  ];

  const premiumFeatures = [
    t('premiumFeature1'),
    t('premiumFeature2'),
    t('premiumFeature3'),
    t('premiumFeature4'),
    t('premiumFeature5'),
    t('premiumFeature6'),
    t('premiumFeature7'),
    t('premiumFeature8'),
  ];

  return (
    <>
      <Helmet>
        <title>{`${t('pricing')} - CV Generator AI`}</title>
        <meta name="description" content="Simple, transparent pricing for CV Generator AI. Start free, upgrade to Premium for unlimited CVs." />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1">
          <section className="py-20 bg-gradient-to-b from-muted/50 to-background">
            <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center mb-16"
              >
                <h1 className="text-4xl md:text-5xl font-bold mb-4">{t('pricingTitle')}</h1>
                <p className="text-lg text-muted-foreground max-w-xl mx-auto">{t('pricingSubtitle')}</p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="relative flex flex-col bg-card border border-border rounded-2xl p-8 shadow-sm"
                >
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="h-5 w-5 text-muted-foreground" />
                      <h2 className="text-xl font-bold">{t('freePlan')}</h2>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">{t('freePlanDesc')}</p>
                    <div className="flex items-end gap-1">
                      <span className="text-4xl font-bold">{t('freePlanPrice')}</span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {freeFeatures.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-5 h-5 rounded-full bg-muted flex items-center justify-center mt-0.5">
                          <Check className="h-3 w-3 text-foreground" />
                        </div>
                        <span className="text-sm text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link to="/generator">
                    <Button variant="outline" className="w-full" size="lg">
                      {t('getStartedFree')}
                    </Button>
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="relative flex flex-col bg-primary text-primary-foreground rounded-2xl p-8 shadow-xl ring-2 ring-primary"
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full shadow">
                      {t('mostPopular')}
                    </span>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-5 w-5 text-primary-foreground/80" />
                      <h2 className="text-xl font-bold">{t('premiumPlan')}</h2>
                    </div>
                    <p className="text-sm text-primary-foreground/70 mb-4">{t('premiumPlanDesc')}</p>
                    <div className="flex items-end gap-1">
                      <span className="text-4xl font-bold">{t('premiumPlanPrice')}</span>
                      <span className="text-primary-foreground/70 mb-1 text-sm">{t('perMonth')}</span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {premiumFeatures.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center mt-0.5">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                        <span className="text-sm text-primary-foreground/90">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-3">
                    <Button
                      variant="secondary"
                      className="w-full bg-white text-primary hover:bg-white/90"
                      size="lg"
                      disabled
                    >
                      {t('getStartedPremium')} — {t('comingSoon')}
                    </Button>
                    <p className="text-xs text-center text-primary-foreground/60">
                      {t('pricingFaq')}
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PricingPage;
