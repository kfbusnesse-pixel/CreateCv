
import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import {
  Sparkles, Globe, FileDown, Zap,
  ArrowRight, FileText, Palette, Download,
  ShieldCheck, Clock, Languages, Star,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import ReviewsSection from '@/components/ReviewsSection.jsx';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] } }),
};

const HomePage = () => {
  const { t } = useLanguage();

  const steps = [
    { number: '01', icon: FileText, title: t('step1Title'), desc: t('step1Desc') },
    { number: '02', icon: Palette, title: t('step2Title'), desc: t('step2Desc') },
    { number: '03', icon: Download, title: t('step3Title'), desc: t('step3Desc') },
  ];

  const features = [
    { icon: Sparkles, title: t('feature1Title'), description: t('feature1Desc'), gradient: 'from-violet-500 to-purple-600' },
    { icon: Globe, title: t('feature2Title'), description: t('feature2Desc'), gradient: 'from-fuchsia-500 to-pink-600' },
    { icon: FileDown, title: t('feature3Title'), description: t('feature3Desc'), gradient: 'from-indigo-500 to-violet-600' },
    { icon: Zap, title: t('feature4Title'), description: t('feature4Desc'), gradient: 'from-pink-500 to-rose-600' },
  ];

  const trust = [
    { icon: ShieldCheck, label: 'RGPD compliant' },
    { icon: Clock, label: t('heroBadge').split('·')[0]?.trim() || 'AI-powered' },
    { icon: Languages, label: '4 langues' },
    { icon: Star, label: 'GPT-4o' },
  ];

  return (
    <>
      <Helmet>
        <title>CurriculAI — Créez votre CV professionnel en quelques minutes</title>
        <meta
          name="description"
          content="Générez des CV professionnels personnalisés en plusieurs langues grâce à l'intelligence artificielle. Support EN, FR, ES, AR."
        />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1">

          {/* ── HERO ────────────────────────────────────────────── */}
          <section
            className="relative min-h-[95vh] flex items-center justify-center overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0d0521 0%, #1a0b3b 40%, #0f1c45 100%)' }}
          >
            {/* Glow orbs */}
            <div className="pointer-events-none absolute -top-32 left-1/4 w-[700px] h-[700px] rounded-full opacity-30"
              style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)', filter: 'blur(80px)' }} />
            <div className="pointer-events-none absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full opacity-20"
              style={{ background: 'radial-gradient(circle, #ec4899 0%, transparent 70%)', filter: 'blur(80px)' }} />
            <div className="pointer-events-none absolute top-1/2 left-0 w-[400px] h-[400px] rounded-full opacity-15"
              style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)', filter: 'blur(60px)' }} />

            {/* Subtle grid */}
            <div className="pointer-events-none absolute inset-0 opacity-[0.04]"
              style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

            <div className="relative z-10 container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-28 text-center">

              {/* Badge */}
              <motion.div initial="hidden" animate="show" variants={fadeUp}>
                <span className="inline-flex items-center gap-2 text-sm font-medium px-5 py-2 rounded-full mb-8 border"
                  style={{ background: 'rgba(124,58,237,0.15)', borderColor: 'rgba(167,139,250,0.3)', color: '#c4b5fd', backdropFilter: 'blur(12px)' }}>
                  <Sparkles className="h-3.5 w-3.5" />
                  {t('heroBadge')}
                </span>
              </motion.div>

              {/* H1 with gradient */}
              <motion.h1
                custom={1} initial="hidden" animate="show" variants={fadeUp}
                className="text-gradient text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-[1.08] tracking-tight"
              >
                {t('heroTitle')}
              </motion.h1>

              <motion.p
                custom={2} initial="hidden" animate="show" variants={fadeUp}
                className="text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed"
                style={{ color: 'rgba(196,181,253,0.75)' }}
              >
                {t('heroSubtitle')}
              </motion.p>

              {/* CTA buttons */}
              <motion.div
                custom={3} initial="hidden" animate="show" variants={fadeUp}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Link to="/generator">
                  <Button
                    size="lg"
                    className="text-white text-base px-9 py-6 font-semibold shadow-lg gap-2 border-0"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7, #ec4899)', boxShadow: '0 0 40px rgba(124,58,237,0.5)' }}
                  >
                    {t('heroButton')}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/pricing">
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-base px-9 py-6 font-medium"
                    style={{ borderColor: 'rgba(167,139,250,0.4)', color: '#e9d5ff', background: 'rgba(124,58,237,0.1)', backdropFilter: 'blur(12px)' }}
                  >
                    {t('heroButtonSecondary')}
                  </Button>
                </Link>
              </motion.div>

              {/* Trust chips */}
              <motion.div
                custom={4} initial="hidden" animate="show" variants={fadeUp}
                className="mt-14 flex flex-wrap justify-center gap-5"
              >
                {trust.map(({ icon: Icon, label }) => (
                  <span key={label} className="flex items-center gap-1.5 text-sm" style={{ color: 'rgba(196,181,253,0.55)' }}>
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </span>
                ))}
              </motion.div>
            </div>
          </section>

          {/* ── HOW IT WORKS ────────────────────────────────────── */}
          <section className="py-28 bg-white">
            <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-20">
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-primary mb-3">Simple & rapide</span>
                <h2 className="text-4xl md:text-5xl font-bold mb-3 tracking-tight">{t('howItWorksTitle')}</h2>
                <p className="text-lg text-muted-foreground">{t('howItWorksSubtitle')}</p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                <div className="hidden md:block absolute top-10 left-[22%] right-[22%] h-px"
                  style={{ background: 'linear-gradient(90deg, transparent, #a855f7, transparent)' }} />
                {steps.map((step, i) => {
                  const Icon = step.icon;
                  return (
                    <motion.div key={i} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={fadeUp}
                      className="relative text-center flex flex-col items-center group">
                      <div className="relative mb-6 z-10">
                        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto"
                          style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(168,85,247,0.12))', border: '1px solid rgba(124,58,237,0.2)' }}>
                          <Icon className="h-9 w-9 text-primary" />
                        </div>
                        <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}>
                          {i + 1}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed max-w-[220px] mx-auto">{step.desc}</p>
                    </motion.div>
                  );
                })}
              </div>

              <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} custom={4} variants={fadeUp} className="text-center mt-14">
                <Link to="/generator">
                  <Button size="lg" className="gap-2 px-8 text-white border-0"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}>
                    {t('ctaButtonPrimary')} <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </section>

          {/* ── FEATURES ────────────────────────────────────────── */}
          <section className="py-28" style={{ background: 'linear-gradient(180deg, #faf5ff 0%, #f5f0ff 50%, #fdf4ff 100%)' }}>
            <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-20">
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-primary mb-3">Fonctionnalités</span>
                <h2 className="text-4xl md:text-5xl font-bold tracking-tight">{t('featuresTitle')}</h2>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {features.map((feature, i) => {
                  const Icon = feature.icon;
                  return (
                    <motion.div key={i} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} variants={fadeUp}
                      className="bg-white rounded-2xl p-7 flex gap-5 card-glow transition-all duration-300 hover:-translate-y-0.5 border border-violet-100/80">
                      <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold mb-1.5 text-base">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ── PRICING PREVIEW ─────────────────────────────────── */}
          <section className="py-28"
            style={{ background: 'linear-gradient(135deg, #0d0521 0%, #1a0b3b 50%, #0f1c45 100%)' }}>
            <div className="relative overflow-hidden">
              <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] opacity-25"
                style={{ background: 'radial-gradient(ellipse, #7c3aed 0%, transparent 70%)', filter: 'blur(60px)' }} />
              <div className="relative container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
                <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
                  <span className="inline-block text-xs font-bold uppercase tracking-widest mb-4" style={{ color: '#a78bfa' }}>Tarifs</span>
                  <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-gradient">{t('pricingTitle')}</h2>
                  <p className="text-lg mb-10" style={{ color: 'rgba(196,181,253,0.7)' }}>{t('pricingSubtitle')}</p>
                  <Link to="/pricing">
                    <Button size="lg" className="gap-2 text-base font-semibold border-0 text-white px-10 py-6"
                      style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7, #ec4899)', boxShadow: '0 0 40px rgba(124,58,237,0.5)' }}>
                      {t('ctaButtonSecondary')} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </div>
          </section>

          {/* ── AVIS CLIENTS ────────────────────────────────────── */}
          <ReviewsSection />

          {/* ── CTA FINAL ───────────────────────────────────────── */}
          <section className="py-28 relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 40%, #9333ea 70%, #c026d3 100%)' }}>
            <div className="pointer-events-none absolute inset-0 opacity-20"
              style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, #fff 0%, transparent 50%), radial-gradient(circle at 70% 50%, #fff 0%, transparent 50%)' }} />
            <div className="relative container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
              <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
                <h2 className="text-4xl md:text-5xl font-extrabold mb-5 text-white tracking-tight">{t('ctaTitle')}</h2>
                <p className="text-xl text-white/75 mb-10">{t('ctaSubtitle')}</p>
                <Link to="/generator">
                  <Button size="lg"
                    className="bg-white font-bold text-base px-12 py-7 gap-2 border-0 shadow-2xl hover:bg-white/95 transition-all hover:scale-105"
                    style={{ color: '#7c3aed' }}>
                    {t('ctaButtonPrimary')} <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </section>

        </main>

        <Footer />
      </div>
    </>
  );
};

export default HomePage;
