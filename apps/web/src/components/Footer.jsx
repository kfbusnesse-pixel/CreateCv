
import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import AnimatedLogo from '@/components/AnimatedLogo.jsx';

const openCookiePanel = () => window.dispatchEvent(new CustomEvent('openCookieConsent'));

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer style={{ background: 'linear-gradient(180deg, #0d0521 0%, #0a0118 100%)' }}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          <div className="md:col-span-2">
            <div className="mb-4">
              <AnimatedLogo size="sm" />
            </div>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: 'rgba(196,181,253,0.5)' }}>
              {t('footerTagline')}
            </p>
            <div className="flex gap-3 mt-6">
              {[
                { href: 'https://github.com', Icon: Github, label: 'GitHub' },
                { href: 'https://twitter.com', Icon: Twitter, label: 'Twitter' },
                { href: 'https://linkedin.com', Icon: Linkedin, label: 'LinkedIn' },
              ].map(({ href, Icon, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110"
                  style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)', color: '#a78bfa' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,58,237,0.3)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(124,58,237,0.15)'}>
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <span className="font-bold mb-5 block text-xs uppercase tracking-widest" style={{ color: '#a78bfa' }}>
              {t('quickLinks')}
            </span>
            <div className="flex flex-col gap-3">
              {[
                { to: '/', label: t('home') },
                { to: '/generator', label: t('generator') },
                { to: '/pricing', label: t('pricing') },
                { to: '/about', label: t('about') },
                { to: '/contact', label: t('contact') },
              ].map(({ to, label }) => (
                <Link key={to} to={to}
                  className="text-sm transition-all duration-200 hover:translate-x-1"
                  style={{ color: 'rgba(196,181,253,0.55)' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(196,181,253,0.55)'}>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <span className="font-bold mb-5 block text-xs uppercase tracking-widest" style={{ color: '#a78bfa' }}>
              {t('legal')}
            </span>
            <div className="flex flex-col gap-3">
              {[
                { to: '/privacy', label: t('privacy') },
                { to: '/terms', label: t('terms') },
                { to: '/legal', label: t('legal') },
              ].map(({ to, label }) => (
                <Link key={to} to={to}
                  className="text-sm transition-all duration-200 hover:translate-x-1"
                  style={{ color: 'rgba(196,181,253,0.55)' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(196,181,253,0.55)'}>
                  {label}
                </Link>
              ))}
              <button onClick={openCookiePanel}
                className="text-sm text-left transition-all duration-200 hover:translate-x-1"
                style={{ color: 'rgba(196,181,253,0.55)' }}
                onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(196,181,253,0.55)'}>
                {t('manageCookies')}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
          style={{ borderTop: '1px solid rgba(124,58,237,0.2)' }}>
          <p className="text-xs" style={{ color: 'rgba(196,181,253,0.35)' }}>{t('copyright')}</p>
          <p className="text-xs" style={{ color: 'rgba(196,181,253,0.35)' }}>Made with ❤️ · Powered by GPT-4o</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
