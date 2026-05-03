
import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import {
  Sparkles, Globe, FileDown, Zap,
  CheckCircle2, ArrowRight, Star, Users, Languages, ThumbsUp,
  FileText, Palette, Download,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import ReviewsSection from '@/components/ReviewsSection.jsx';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.1 } }),
};

const HomePage = () => {
  const { t } = useLanguage();

  const stats = [
    { value: '50 000+', label: t('statsUsers'), icon: Users },
    { value: '4', label: t('statsLanguages'), icon: Languages },
    { value: '4.9 / 5', label: t('statsRating'), icon: Star },
    { value: '100%', label: t('statsFree'), icon: ThumbsUp },
  ];

  const steps = [
    { number: '01', icon: FileText, title: t('step1Title'), desc: t('step1Desc') },
    { number: '02', icon: Palette, title: t('step2Title'), desc: t('step2Desc') },
    { number: '03', icon: Download, title: t('step3Title'), desc: t('step3Desc') },
  ];

  const features = [
    { icon: Sparkles, title: t('feature1Title'), description: t('feature1Desc') },
    { icon: Globe, title: t('feature2Title'), description: t('feature2Desc') },
    { icon: FileDown, title: t('feature3Title'), description: t('feature3Desc') },
    { icon: Zap, title: t('feature4Title'), description: t('feature4Desc') },
  ];

  const testimonials = [
    { text: t('testimonial1Text'), author: t('testimonial1Author'), role: t('testimonial1Role') },
    { text: t('testimonial2Text'), author: t('testimonial2Author'), role: t('testimonial2Role') },
    { text: t('testimonial3Text'), author: t('testimonial3Author'), role: t('testimonial3Role') },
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
          {/* HERO */}
          <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary via-blue-700 to-indigo-900">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.08)_0%,_transparent_60%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(99,102,241,0.3)_0%,_transparent_60%)]" />

            <div className="relative z-10 container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-24 text-center">
              <motion.div
                initial="hidden"
                animate="show"
                variants={fadeUp}
              >
                <span className="inline-flex items-center gap-2 bg-white/10 text-white/90 text-sm font-medium px-4 py-1.5 rounded-full border border-white/20 mb-6 backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t('heroBadge')}
                </span>
              </motion.div>

              <motion.h1
                custom={1}
                initial="hidden"
                animate="show"
                variants={fadeUp}
                className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight"
                style={{ letterSpacing: '-0.02em' }}
              >
                {t('heroTitle')}
              </motion.h1>

              <motion.p
                custom={2}
                initial="hidden"
                animate="show"
                variants={fadeUp}
                className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed"
              >
                {t('heroSubtitle')}
              </motion.p>

              <motion.div
                custom={3}
                initial="hidden"
                animate="show"
                variants={fadeUp}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Link to="/generator">
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 text-base px-8 py-6 shadow-lg shadow-black/20 gap-2"
                  >
                    {t('heroButton')}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/pricing">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/40 text-white bg-white/10 hover:bg-white/20 text-base px-8 py-6 backdrop-blur-sm"
                  >
                    {t('heroButtonSecondary')}
                  </Button>
                </Link>
              </motion.div>

              <motion.div
                custom={4}
                initial="hidden"
                animate="show"
                variants={fadeUp}
                className="mt-12 flex flex-wrap justify-center gap-6"
              >
                {['🔒 RGPD compliant', '⚡ Génération en 10s', '📄 Export PDF', '🌍 4 langues'].map((item) => (
                  <span key={item} className="text-sm text-white/60">{item}</span>
                ))}
              </motion.div>
            </div>
          </section>

          {/* STATS */}
          <section className="py-14 bg-card border-b border-border">
            <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                {stats.map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={i}
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true }}
                      custom={i}
                      variants={fadeUp}
                      className="text-center"
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="text-2xl font-bold mb-1">{stat.value}</div>
                      <div className="text-sm text-muted-foreground">{stat.label}</div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section className="py-24 bg-background">
            <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center mb-16"
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-3">{t('howItWorksTitle')}</h2>
                <p className="text-lg text-muted-foreground">{t('howItWorksSubtitle')}</p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                <div className="hidden md:block absolute top-10 left-[20%] right-[20%] h-px bg-gradient-to-r from-transparent via-border to-transparent" />
                {steps.map((step, i) => {
                  const Icon = step.icon;
                  return (
                    <motion.div
                      key={i}
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true }}
                      custom={i}
                      variants={fadeUp}
                      className="relative text-center flex flex-col items-center"
                    >
                      <div className="w-20 h-20 rounded-2xl bg-primary/5 border border-primary/20 flex items-center justify-center mb-5 relative z-10">
                        <Icon className="h-9 w-9 text-primary" />
                        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                          {i + 1}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed max-w-[240px] mx-auto">{step.desc}</p>
                    </motion.div>
                  );
                })}
              </div>

              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={4}
                variants={fadeUp}
                className="text-center mt-12"
              >
                <Link to="/generator">
                  <Button size="lg" className="gap-2 px-8">
                    {t('ctaButtonPrimary')} <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </section>

          {/* FEATURES */}
          <section className="py-24 bg-muted/30">
            <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center mb-16"
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-3">{t('featuresTitle')}</h2>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {features.map((feature, i) => {
                  const Icon = feature.icon;
                  return (
                    <motion.div
                      key={i}
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true }}
                      custom={i}
                      variants={fadeUp}
                      className="bg-card rounded-2xl border border-border p-6 flex gap-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* TESTIMONIALS */}
          <section className="py-24 bg-background">
            <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center mb-16"
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-3">{t('testimonialsTitle')}</h2>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((item, i) => (
                  <motion.div
                    key={i}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    custom={i}
                    variants={fadeUp}
                    className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4"
                  >
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, si) => (
                        <Star key={si} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">"{item.text}"</p>
                    <div>
                      <div className="font-semibold text-sm">{item.author}</div>
                      <div className="text-xs text-muted-foreground">{item.role}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* PRICING PREVIEW */}
          <section className="py-24 bg-gradient-to-b from-muted/30 to-background">
            <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center mb-10"
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-3">{t('pricingTitle')}</h2>
                <p className="text-lg text-muted-foreground">{t('pricingSubtitle')}</p>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={1}
                variants={fadeUp}
                className="bg-card border border-border rounded-2xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6"
              >
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl font-bold">{t('freePlan')}</span>
                    <span className="bg-primary/10 text-primary text-xs font-semibold px-2.5 py-1 rounded-full">
                      {t('freePlanPrice')}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {[t('freeFeature1'), t('freeFeature2'), t('freeFeature3'), t('freeFeature4')].map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                        {f}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3 min-w-[180px] text-center">
                  <Link to="/generator">
                    <Button className="w-full gap-2">
                      {t('ctaButtonPrimary')} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/pricing" className="text-sm text-primary hover:underline">
                    {t('ctaButtonSecondary')} →
                  </Link>
                </div>
              </motion.div>
            </div>
          </section>

          {/* AVIS CLIENTS */}
          <ReviewsSection />

          {/* CTA FINAL */}
          <section className="py-24 bg-primary text-primary-foreground">
            <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('ctaTitle')}</h2>
                <p className="text-lg text-primary-foreground/80 mb-8">{t('ctaSubtitle')}</p>
                <Link to="/generator">
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 px-10 py-6 text-base gap-2"
                  >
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
