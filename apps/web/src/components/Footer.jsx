
import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Github, Twitter, Linkedin } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';

const openCookiePanel = () => window.dispatchEvent(new CustomEvent('openCookieConsent'));

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
                <FileText className="h-3.5 w-3.5 text-primary-foreground" />
              </div>
              <span className="font-bold text-lg">CV Generator AI</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              {t('footerTagline')}
            </p>
            <div className="flex gap-3 mt-4">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all" aria-label="GitHub">
                <Github className="h-4 w-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all" aria-label="Twitter">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all" aria-label="LinkedIn">
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <span className="font-semibold mb-4 block text-sm uppercase tracking-wide text-muted-foreground">{t('quickLinks')}</span>
            <div className="flex flex-col gap-2">
              <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-all duration-200">{t('home')}</Link>
              <Link to="/generator" className="text-sm text-muted-foreground hover:text-primary transition-all duration-200">{t('generator')}</Link>
              <Link to="/pricing" className="text-sm text-muted-foreground hover:text-primary transition-all duration-200">{t('pricing')}</Link>
              <Link to="/about" className="text-sm text-muted-foreground hover:text-primary transition-all duration-200">{t('about')}</Link>
            </div>
          </div>

          <div>
            <span className="font-semibold mb-4 block text-sm uppercase tracking-wide text-muted-foreground">{t('legal')}</span>
            <div className="flex flex-col gap-2">
              <Link to="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-all duration-200">{t('privacy')}</Link>
              <Link to="/terms" className="text-sm text-muted-foreground hover:text-primary transition-all duration-200">{t('terms')}</Link>
              <Link to="/legal" className="text-sm text-muted-foreground hover:text-primary transition-all duration-200">{t('legal')}</Link>
              <button
                onClick={openCookiePanel}
                className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 text-left"
              >
                {t('manageCookies')}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">{t('copyright')}</p>
          <p className="text-xs text-muted-foreground">Made with ❤️ · Powered by GPT-4o</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
