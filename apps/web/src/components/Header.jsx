
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Globe, FileText } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const Header = () => {
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();

  const languages = [
    { code: 'EN', label: 'English', flag: '🇬🇧' },
    { code: 'FR', label: 'Français', flag: '🇫🇷' },
    { code: 'ES', label: 'Español', flag: '🇪🇸' },
    { code: 'AR', label: 'العربية', flag: '🇸🇦' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 transition-all duration-200 hover:opacity-80">
            <FileText className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">CV Generator AI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-medium transition-all duration-200 hover:text-primary ${
                isActive('/') ? 'text-primary' : 'text-foreground'
              }`}
            >
              {t('home')}
            </Link>
            <Link
              to="/generator"
              className={`text-sm font-medium transition-all duration-200 hover:text-primary ${
                isActive('/generator') ? 'text-primary' : 'text-foreground'
              }`}
            >
              {t('generator')}
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-[140px] transition-all duration-200">
                <Globe className="h-4 w-4 mr-2" />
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

            <Link
              to="/signin"
              className="text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-primary"
            >
              {t('signIn')}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
