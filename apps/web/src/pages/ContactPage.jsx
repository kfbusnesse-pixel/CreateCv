import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Mail, Send, CheckCircle2 } from 'lucide-react';

const ContactPage = () => {
  const { t } = useLanguage();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const update = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error(t('contactRequiredError'));
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || t('contactErrorGeneric'));
        return;
      }
      setSent(true);
      toast.success(t('contactSuccess'));
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      toast.error(t('contactErrorGeneric'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('contactTitle')} - CurriculAI`}</title>
        <meta name="description" content={t('contactSubtitle')} />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 bg-muted/30">
          <div className="container mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center mb-10">
              <div className="inline-flex w-14 h-14 rounded-2xl bg-primary/10 items-center justify-center mb-4">
                <Mail className="h-7 w-7 text-primary" />
              </div>
              <h1 className="text-4xl font-bold mb-3">{t('contactTitle')}</h1>
              <p className="text-muted-foreground">{t('contactSubtitle')}</p>
            </div>

            <div className="bg-card rounded-2xl shadow-sm border p-6 md:p-8">
              {sent ? (
                <div className="text-center py-8">
                  <div className="inline-flex w-14 h-14 rounded-full bg-green-100 items-center justify-center mb-4">
                    <CheckCircle2 className="h-7 w-7 text-green-600" />
                  </div>
                  <h2 className="text-xl font-semibold mb-2">{t('contactSentTitle')}</h2>
                  <p className="text-muted-foreground mb-6">{t('contactSentBody')}</p>
                  <Button variant="outline" onClick={() => setSent(false)}>{t('contactSendAnother')}</Button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4" noValidate>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contact-name">{t('contactName')} *</Label>
                      <Input id="contact-name" value={form.name} onChange={update('name')} required maxLength={120} autoComplete="name" />
                    </div>
                    <div>
                      <Label htmlFor="contact-email">{t('contactEmail')} *</Label>
                      <Input id="contact-email" type="email" value={form.email} onChange={update('email')} required maxLength={200} autoComplete="email" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="contact-subject">{t('contactSubject')}</Label>
                    <Input id="contact-subject" value={form.subject} onChange={update('subject')} maxLength={200} />
                  </div>
                  <div>
                    <Label htmlFor="contact-message">{t('contactMessage')} *</Label>
                    <Textarea id="contact-message" value={form.message} onChange={update('message')} required rows={6} maxLength={5000} />
                    <p className="text-xs text-muted-foreground mt-1">{form.message.length} / 5000</p>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full" size="lg">
                    <Send className="h-4 w-4 mr-2" />
                    {loading ? t('contactSending') : t('contactSend')}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">{t('contactPrivacyNote')}</p>
                </form>
              )}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default ContactPage;
