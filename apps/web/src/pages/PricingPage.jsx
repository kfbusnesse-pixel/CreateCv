
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Check, Sparkles, Lock, Loader2, Zap } from 'lucide-react';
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
    gradient: 'linear-gradient(135deg, #3b82f6, #6366f1)',
    glow: 'rgba(99,102,241,0.3)',
    badge: null,
    features: ['featureSimple1', 'featureSimple2', 'featureSimple3', 'featureSimple4'],
  },
  {
    key: 'professional',
    labelKey: 'templateProfessional',
    descKey: 'templateProfessionalDesc',
    priceKey: 'templateProfessionalPrice',
    gradient: 'linear-gradient(135deg, #475569, #1e293b)',
    glow: 'rgba(71,85,105,0.3)',
    badge: null,
    features: ['featurePro1', 'featurePro2', 'featurePro3', 'featurePro4'],
  },
  {
    key: 'premium',
    labelKey: 'templatePremium',
    descKey: 'templatePremiumDesc',
    priceKey: 'templatePremiumPrice',
    gradient: 'linear-gradient(135deg, #7c3aed, #a855f7, #ec4899)',
    glow: 'rgba(124,58,237,0.4)',
    badge: 'mostPopular',
    features: ['featurePremium1', 'featurePremium2', 'featurePremium3', 'featurePremium4'],
  },
  {
    key: 'premium-cover',
    labelKey: 'templatePremiumCover',
    descKey: 'templatePremiumCoverDesc',
    priceKey: 'templatePremiumCoverPrice',
    gradient: 'linear-gradient(135deg, #0d9488, #059669)',
    glow: 'rgba(13,148,136,0.3)',
    badge: null,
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
          {/* Hero */}
          <section className="relative py-24 overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0d0521 0%, #1a0b3b 50%, #0f1c45 100%)' }}>
            <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] opacity-25"
              style={{ background: 'radial-gradient(ellipse, #7c3aed 0%, transparent 70%)', filter: 'blur(60px)' }} />
            <div className="relative container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="text-center mb-4"
              >
                <span className="inline-block text-xs font-bold uppercase tracking-widest mb-4" style={{ color: '#a78bfa' }}>
                  Paiement unique
                </span>
                <h1 className="text-gradient text-4xl md:text-5xl lg:text-6xl font-extrabold mb-5 tracking-tight">
                  {t('pricingTitle')}
                </h1>
                <p className="text-lg max-w-xl mx-auto mb-6" style={{ color: 'rgba(196,181,253,0.7)' }}>
                  {t('pricingSubtitle')}
                </p>
                <div className="inline-flex items-center gap-2 text-sm font-semibold px-5 py-2 rounded-full"
                  style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(167,139,250,0.3)', color: '#c4b5fd' }}>
                  <Lock className="h-4 w-4" />
                  {t('oneTimePayment')}
                </div>
              </motion.div>
            </div>
          </section>

          {/* Cards */}
          <section className="py-16 bg-gradient-to-b from-[#faf5ff] to-white">
            <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 -mt-10">
                {TEMPLATES.map((tpl, i) => (
                  <motion.div
                    key={tpl.key}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className={`relative flex flex-col bg-white rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 ${tpl.badge ? 'ring-2' : ''}`}
                    style={{
                      boxShadow: tpl.badge
                        ? `0 0 0 2px #7c3aed, 0 20px 60px ${tpl.glow}`
                        : `0 4px 24px rgba(0,0,0,0.07)`,
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.boxShadow = `0 20px 60px ${tpl.glow}, 0 4px 16px rgba(0,0,0,0.05)`;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.boxShadow = tpl.badge
                        ? `0 0 0 2px #7c3aed, 0 20px 60px ${tpl.glow}`
                        : `0 4px 24px rgba(0,0,0,0.07)`;
                    }}
                  >
                    {tpl.badge && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full text-white"
                          style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}>
                          <Zap className="h-3 w-3" />
                          {t(tpl.badge)}
                        </span>
                      </div>
                    )}

                    <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 shadow-lg"
                      style={{ background: tpl.gradient }}>
                      <Sparkles className="h-5 w-5 text-white" />
                    </div>

                    <h2 className="text-base font-bold mb-1">{t(tpl.labelKey)}</h2>
                    <p className="text-xs text-muted-foreground mb-5 leading-relaxed">{t(tpl.descKey)}</p>

                    <div className="mb-6">
                      <span className="text-3xl font-extrabold tracking-tight"
                        style={{ background: tpl.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                        {t(tpl.priceKey)}
                      </span>
                      <p className="text-xs text-muted-foreground mt-1">{t('oneTimeLabel')}</p>
                    </div>

                    <ul className="space-y-2.5 mb-6 flex-1">
                      {tpl.features.map((fKey) => (
                        <li key={fKey} className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center mt-0.5"
                            style={{ background: tpl.gradient }}>
                            <Check className="h-2.5 w-2.5 text-white" />
                          </div>
                          <span className="text-sm text-muted-foreground leading-tight">{t(fKey)}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      onClick={() => handleCheckout(tpl.key)}
                      disabled={loadingKey !== null}
                      className="w-full text-white font-semibold border-0 py-5"
                      style={{ background: tpl.gradient }}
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

              {/* Security badge */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className="mt-14 text-center"
              >
                <div className="inline-flex items-center gap-2 text-sm text-muted-foreground px-6 py-3 rounded-full"
                  style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)' }}>
                  <Lock className="h-4 w-4 text-primary" />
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
