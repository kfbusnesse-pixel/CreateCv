
import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Sparkles, Globe, FileDown, Zap } from 'lucide-react';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';

const HomePage = () => {
  const { t } = useLanguage();

  const features = [
    {
      icon: Sparkles,
      title: t('feature1Title'),
      description: t('feature1Desc'),
    },
    {
      icon: Globe,
      title: t('feature2Title'),
      description: t('feature2Desc'),
    },
    {
      icon: FileDown,
      title: t('feature3Title'),
      description: t('feature3Desc'),
    },
    {
      icon: Zap,
      title: t('feature4Title'),
      description: t('feature4Desc'),
    },
  ];

  return (
    <>
      <Helmet>
        <title>CV Generator AI - Create professional CVs in minutes</title>
        <meta
          name="description"
          content="Generate tailored, professional resumes in multiple languages with the power of artificial intelligence. Support for English, French, Spanish, and Arabic."
        />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1">
          <section
            className="relative min-h-screen flex items-center justify-center overflow-hidden"
            style={{
              backgroundImage: 'url(https://images.unsplash.com/photo-1648134859182-98df6e93ef58)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-secondary/85 to-primary/90" />
            
            <div className="relative z-10 container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center max-w-4xl mx-auto"
              >
                <h1
                  className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight"
                  style={{ letterSpacing: '-0.02em' }}
                >
                  {t('heroTitle')}
                </h1>
                <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
                  {t('heroSubtitle')}
                </p>
                <Link to="/generator">
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-6 transition-all duration-200 active:scale-[0.98]"
                  >
                    {t('heroButton')}
                  </Button>
                </Link>
              </motion.div>
            </div>
          </section>

          <section className="py-20 bg-background">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-center mb-16"
              >
                <h2 className="text-3xl md:text-4xl font-semibold mb-4">
                  {t('featuresTitle')}
                </h2>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  const isEven = index % 2 === 0;
                  
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className={`flex items-center gap-6 ${!isEven ? 'md:flex-row-reverse' : ''}`}
                    >
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                          <Icon className="h-8 w-8 text-primary" />
                        </div>
                      </div>
                      <div className={!isEven ? 'md:text-right' : ''}>
                        <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="py-20 bg-muted/50">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-center max-w-2xl mx-auto"
              >
                <h2 className="text-3xl md:text-4xl font-semibold mb-6">
                  Ready to create your professional CV?
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Join thousands of professionals who have created their perfect CV with AI
                </p>
                <Link to="/generator">
                  <Button
                    size="lg"
                    className="text-lg px-8 py-6 transition-all duration-200 active:scale-[0.98]"
                  >
                    {t('heroButton')}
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
