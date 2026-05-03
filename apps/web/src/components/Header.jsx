
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Globe, Menu, X, Sparkles } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import AnimatedLogo from '@/components/AnimatedLogo.jsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';

const Header = () => {
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const languages = [
    { code: 'EN', label: 'English', flag: '🇬🇧' },
    { code: 'FR', label: 'Français', flag: '🇫🇷' },
    { code: 'ES', label: 'Español', flag: '🇪🇸' },
    { code: 'AR', label: 'العربية', flag: '🇸🇦' },
  ];

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/', label: t('home') },
    { to: '/generator', label: t('generator') },
    { to: '/pricing', label: t('pricing') },
    { to: '/contact', label: t('contact') },
  ];

  const isHero = location.pathname === '/';

  const headerBg = scrolled
    ? 'rgba(255,255,255,0.92)'
    : isHero
    ? 'rgba(13,5,33,0.7)'
    : 'rgba(255,255,255,0.92)';

  const headerBorder = scrolled
    ? 'rgba(124,58,237,0.12)'
    : isHero
    ? 'rgba(124,58,237,0.2)'
    : 'rgba(124,58,237,0.12)';

  const navColor = (path) => {
    const active = isActive(path);
    const onDark = !scrolled && isHero;
    if (active) return onDark ? '#c4b5fd' : 'hsl(var(--primary))';
    return onDark ? 'rgba(196,181,253,0.65)' : 'hsl(var(--muted-foreground))';
  };

  const logoInvert = !scrolled && isHero;

  return (
    <header
      className="sticky top-0 z-50 w-full transition-all duration-300"
      style={{
        background: headerBg,
        borderBottom: `1px solid ${headerBorder}`,
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: scrolled ? '0 2px 24px rgba(124,58,237,0.08)' : 'none',
      }}
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          <Link to="/" className="flex items-center transition-all duration-200 hover:opacity-80">
            <AnimatedLogo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{ color: navColor(link.to), background: isActive(link.to) ? 'rgba(124,58,237,0.08)' : 'transparent' }}
                onMouseEnter={e => { if (!isActive(link.to)) e.currentTarget.style.background = 'rgba(124,58,237,0.06)'; }}
                onMouseLeave={e => { if (!isActive(link.to)) e.currentTarget.style.background = 'transparent'; }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-[130px] transition-all duration-200" style={
                !scrolled && isHero ? { background: 'rgba(124,58,237,0.15)', borderColor: 'rgba(167,139,250,0.3)', color: '#e9d5ff' } : {}
              }>
                <Globe className="h-4 w-4 mr-1 flex-shrink-0" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    <span className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Link to="/generator" className="hidden md:block">
              <Button size="sm" className="gap-1.5 text-white border-0 font-semibold"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}>
                <Sparkles className="h-3.5 w-3.5" />
                {t('generator')}
              </Button>
            </Link>

            <button
              className="md:hidden p-2 rounded-lg transition-colors"
              style={!scrolled && isHero ? { color: '#c4b5fd', background: 'rgba(124,58,237,0.15)' } : {}}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-nav" className="md:hidden border-t"
          style={{ background: 'rgba(255,255,255,0.97)', borderColor: 'rgba(124,58,237,0.12)', backdropFilter: 'blur(16px)' }}>
          <nav className="container mx-auto max-w-7xl px-4 py-3 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
                style={{
                  color: isActive(link.to) ? 'hsl(var(--primary))' : 'hsl(var(--foreground))',
                  background: isActive(link.to) ? 'rgba(124,58,237,0.08)' : 'transparent',
                }}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/generator"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-2 mt-1"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t('generator')}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
