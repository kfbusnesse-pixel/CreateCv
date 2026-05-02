
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Check, Sparkles, Lock, Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';

const TEMPLATES = [
  {
    key: 'simple',
    labelKey: 'templateSimple',
    descKey: 'templateSimpleDesc',
    priceKey: 'templateSimplePrice',
    color: 'from-blue-500 to-blue-600',
    accent: 'text-blue-600',
    border: 'border-blue-200',
    ring: 'ring-blue-500',
    features: ['featureSimple1', 'featureSimple2', 'featureSimple3', 'featureSimple4'],
  },
  {
    key: 'professional',
    labelKey: 'templateProfessional',
    descKey: 'templateProfessionalDesc',
    priceKey: 'templateProfessionalPrice',
    color: 'from-slate-700 to-slate-800',
    accent: 'text-slate-700',
    border: 'border-slate-200',
    ring: 'ring-slate-700',
    features: ['featurePro1', 'featurePro2', 'featurePro3', 'featurePro4'],
  },
  {
    key: 'premium',
    labelKey: 'templatePremium',
    descKey: 'templatePremiumDesc',
    priceKey: 'templatePremiumPrice',
    color: 'from-violet-600 to-purple-700',
    accent: 'text-violet-600',
    border: 'border-violet-200',
    ring: 'ring-violet-500',
    popular: true,
    features: ['featurePremium1', 'featurePremium2', 'featurePremium3', 'featurePremium4'],
  },
  {
    key: 'premium-cover',
    labelKey: 'templatePremiumCover',
    descKey: 'templatePremiumCoverDesc',
    priceKey: 'templatePremiumCoverPrice',
    color: 'from-teal-600 to-emerald-700',
    accent: 'text-teal-600',
    border: 'border-teal-200',
    ring: 'ring-teal-500',
    features: ['featureCover1', 'featureCover2', 'featureCover3', 'featureCover4'],
  },
];

const PricingPage = () => {
  const { t } = useLanguage();
  const [loadingKey, setLoadingKey] = useState(null);

  const handleCheckout = async (templateKey) => {
    setLoadingKey(templateKey);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout failed');
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message || 'Could not start checkout. Please try again.');
      setLoadingKey(null);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('pricing')} - CurriculAI`}</title>
        <meta name="description" content="Simple one-time pricing for CurriculAI. Pay once, download your professional CV." />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1">
          <section className="py-20 bg-gradient-to-b from-muted/50 to-background">
            <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center mb-4"
              >
                <h1 className="text-4xl md:text-5xl font-bold mb-4">{t('pricingTitle')}</h1>
                <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-4">{t('pricingSubtitle')}</p>
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-semibold px-4 py-2 rounded-full">
                  <Lock className="h-4 w-4" />
                  {t('oneTimePayment')}
                </div>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
                {TEMPLATES.map((tpl, i) => (
                  <motion.div
                    key={tpl.key}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className={`relative flex flex-col bg-card border-2 ${tpl.border} rounded-2xl p-6 shadow-sm hover:shadow-lg transition-shadow ${tpl.popular ? `ring-2 ${tpl.ring}` : ''}`}
                  >
                    {tpl.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span className="bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full shadow">
                          {t('mostPopular')}
                        </span>
                      </div>
                    )}

                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tpl.color} flex items-center justify-center mb-4`}>
                      <Sparkles className="h-6 w-6 text-white" />
                    </div>

                    <h2 className="text-lg font-bold mb-1">{t(tpl.labelKey)}</h2>
                    <p className="text-sm text-muted-foreground mb-4">{t(tpl.descKey)}</p>

                    <div className="mb-6">
                      <span className={`text-3xl font-bold ${tpl.accent}`}>{t(tpl.priceKey)}</span>
                      <p className="text-xs text-muted-foreground mt-1">{t('oneTimeLabel')}</p>
                    </div>

                    <ul className="space-y-2 mb-6 flex-1">
                      {tpl.features.map((fKey) => (
                        <li key={fKey} className="flex items-start gap-2">
                          <div className={`flex-shrink-0 w-4 h-4 rounded-full bg-gradient-to-br ${tpl.color} flex items-center justify-center mt-0.5`}>
                            <Check className="h-2.5 w-2.5 text-white" />
                          </div>
                          <span className="text-sm text-muted-foreground">{t(fKey)}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      onClick={() => handleCheckout(tpl.key)}
                      disabled={loadingKey !== null}
                      className={`w-full bg-gradient-to-br ${tpl.color} text-white hover:opacity-90 border-0`}
                      size="sm"
                    >
                      {loadingKey === tpl.key ? (
                        <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Loading…</>
                      ) : (
                        t('choosePlan')
                      )}
                    </Button>
                  </motion.div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="mt-12 text-center"
              >
                <div className="inline-flex items-center gap-2 text-sm text-muted-foreground bg-muted px-5 py-3 rounded-full">
                  <Lock className="h-4 w-4" />
                  {t('pricingSecure')}
                </div>
              </motion.div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PricingPage;
