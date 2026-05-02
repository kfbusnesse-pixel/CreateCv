
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X, ChevronDown, ChevronUp, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext.jsx';

const COOKIE_KEY = 'cv-generator-cookie-consent';

const CookieConsent = () => {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [prefs, setPrefs] = useState({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const saved = localStorage.getItem(COOKIE_KEY);
    if (!saved) {
      const timer = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handler = () => {
      setShowCustomize(true);
      setVisible(true);
    };
    window.addEventListener('openCookieConsent', handler);
    return () => window.removeEventListener('openCookieConsent', handler);
  }, []);

  const save = (accepted) => {
    localStorage.setItem(COOKIE_KEY, JSON.stringify({ accepted, prefs, date: new Date().toISOString() }));
    setVisible(false);
  };

  const acceptAll = () => {
    setPrefs({ necessary: true, analytics: true, marketing: true });
    localStorage.setItem(COOKIE_KEY, JSON.stringify({
      accepted: true,
      prefs: { necessary: true, analytics: true, marketing: true },
      date: new Date().toISOString(),
    }));
    setVisible(false);
  };

  const rejectAll = () => {
    setPrefs({ necessary: true, analytics: false, marketing: false });
    save(false);
  };

  const saveCustom = () => {
    save(true);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className="fixed bottom-0 left-0 right-0 z-[100] p-4 md:p-6"
        >
          <div className="max-w-4xl mx-auto bg-background border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 md:p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Cookie className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base mb-1">{t('cookieTitle')}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t('cookieText')}{' '}
                    <Link to="/privacy" onClick={rejectAll} className="text-primary hover:underline">
                      {t('cookieLearnMore')}
                    </Link>
                  </p>
                </div>
                <button
                  onClick={rejectAll}
                  className="flex-shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <AnimatePresence>
                {showCustomize && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="border border-border rounded-xl mb-4 divide-y divide-border overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 bg-muted/40">
                        <div>
                          <p className="text-sm font-medium flex items-center gap-2">
                            <Shield className="h-3.5 w-3.5 text-primary" />
                            {t('cookieNecessary')}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">{t('cookieNecessaryDesc')}</p>
                        </div>
                        <div className="w-10 h-5 bg-primary rounded-full flex-shrink-0 ml-3" />
                      </div>

                      <div className="flex items-center justify-between px-4 py-3">
                        <div>
                          <p className="text-sm font-medium">{t('cookieAnalytics')}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{t('cookieAnalyticsDesc')}</p>
                        </div>
                        <button
                          onClick={() => setPrefs(p => ({ ...p, analytics: !p.analytics }))}
                          className={`flex-shrink-0 ml-3 w-10 h-5 rounded-full transition-colors ${
                            prefs.analytics ? 'bg-primary' : 'bg-muted-foreground/30'
                          }`}
                          aria-checked={prefs.analytics}
                          role="switch"
                        >
                          <span
                            className={`block w-4 h-4 rounded-full bg-white shadow transition-transform mx-0.5 ${
                              prefs.analytics ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between px-4 py-3">
                        <div>
                          <p className="text-sm font-medium">{t('cookieMarketing')}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{t('cookieMarketingDesc')}</p>
                        </div>
                        <button
                          onClick={() => setPrefs(p => ({ ...p, marketing: !p.marketing }))}
                          className={`flex-shrink-0 ml-3 w-10 h-5 rounded-full transition-colors ${
                            prefs.marketing ? 'bg-primary' : 'bg-muted-foreground/30'
                          }`}
                          aria-checked={prefs.marketing}
                          role="switch"
                        >
                          <span
                            className={`block w-4 h-4 rounded-full bg-white shadow transition-transform mx-0.5 ${
                              prefs.marketing ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-wrap gap-2 justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCustomize(!showCustomize)}
                  className="text-muted-foreground gap-1"
                >
                  {t('cookieCustomize')}
                  {showCustomize ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </Button>
                {showCustomize ? (
                  <Button size="sm" onClick={saveCustom} className="gap-1">
                    {t('cookieSave')}
                  </Button>
                ) : (
                  <>
                    <Button variant="outline" size="sm" onClick={rejectAll}>
                      {t('cookieReject')}
                    </Button>
                    <Button size="sm" onClick={acceptAll}>
                      {t('cookieAccept')}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
