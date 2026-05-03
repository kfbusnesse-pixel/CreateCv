import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { CheckCircle, Download, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';

const CheckoutSuccessPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const templateKey = searchParams.get('template');
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    fetch(`/api/stripe/checkout/session/${sessionId}`)
      .then(r => r.json())
      .then(data => {
        setSession(data);
        setLoading(false);

        // Promote pending CV to paid CV so the generator can restore it
        if (data?.status === 'paid') {
          try {
            const pending = localStorage.getItem('curriculai_pendingCV');
            if (pending) {
              const parsed = JSON.parse(pending);
              const finalTemplate = data.templateKey || templateKey || parsed.template;
              localStorage.setItem(
                'curriculai_paidCV',
                JSON.stringify({ ...parsed, sessionId, template: finalTemplate })
              );
              localStorage.removeItem('curriculai_pendingCV');
            }
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => setLoading(false));
  }, [sessionId, templateKey]);

  const goToCV = () => {
    navigate('/generator');
  };

  return (
    <>
      <Helmet>
        <title>Payment Confirmed — CurriculAI</title>
      </Helmet>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center py-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-md mx-auto px-4"
          >
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
            </div>

            <h1 className="text-3xl font-bold mb-3">Payment Confirmed!</h1>
            <p className="text-muted-foreground mb-2">
              Thank you for your purchase. Your CV template is ready to use.
            </p>

            {session && !loading && (
              <div className="bg-muted rounded-xl p-4 my-6 text-sm text-left space-y-1">
                {session.customerEmail && (
                  <p><span className="font-medium">Email:</span> {session.customerEmail}</p>
                )}
                {session.amountTotal && (
                  <p>
                    <span className="font-medium">Amount paid:</span>{' '}
                    {(session.amountTotal / 100).toFixed(2)} {session.currency?.toUpperCase()}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
              <Button onClick={goToCV} className="gap-2 w-full sm:w-auto">
                <Download className="h-4 w-4" /> Download my CV
              </Button>
              <Link to="/pricing">
                <Button variant="outline" className="w-full sm:w-auto">
                  Back to Pricing
                </Button>
              </Link>
            </div>
          </motion.div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default CheckoutSuccessPage;
