
import React from 'react';
import { Route, Routes, BrowserRouter as Router } from 'react-router-dom';
import { LanguageProvider } from '@/contexts/LanguageContext.jsx';
import { Toaster } from '@/components/ui/sonner';
import ScrollToTop from '@/components/ScrollToTop.jsx';
import CookieConsent from '@/components/CookieConsent.jsx';
import HomePage from '@/pages/HomePage.jsx';
import CVGeneratorPage from '@/pages/CVGeneratorPage.jsx';
import AboutPage from '@/pages/AboutPage.jsx';
import PrivacyPage from '@/pages/PrivacyPage.jsx';
import TermsPage from '@/pages/TermsPage.jsx';
import SignInPage from '@/pages/SignInPage.jsx';
import PricingPage from '@/pages/PricingPage.jsx';
import LegalPage from '@/pages/LegalPage.jsx';
import CheckoutSuccessPage from '@/pages/CheckoutSuccessPage.jsx';
import ContactPage from '@/pages/ContactPage.jsx';

function App() {
  return (
    <LanguageProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/generator" element={<CVGeneratorPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/legal" element={<LegalPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
        <Toaster position="top-center" richColors />
        <CookieConsent />
      </Router>
    </LanguageProvider>
  );
}

export default App;
