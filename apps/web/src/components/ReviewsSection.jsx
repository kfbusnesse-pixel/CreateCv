import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Star, MessageSquarePlus, Quote } from 'lucide-react';

const StarRow = ({ value, onChange = null, size = 'h-5 w-5' }) => (
  <div className="flex gap-0.5" role={onChange ? 'radiogroup' : undefined} aria-label="rating">
    {[1, 2, 3, 4, 5].map((i) => {
      const filled = i <= value;
      const Btn = onChange ? 'button' : 'span';
      return (
        <Btn
          key={i}
          type={onChange ? 'button' : undefined}
          onClick={onChange ? () => onChange(i) : undefined}
          className={onChange ? 'cursor-pointer transition-transform hover:scale-110' : ''}
          aria-label={onChange ? `${i} étoile${i > 1 ? 's' : ''}` : undefined}
        >
          <Star className={`${size} ${filled ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
        </Btn>
      );
    })}
  </div>
);

const ReviewsSection = () => {
  const { t } = useLanguage();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', rating: 5, comment: '' });

  const load = async () => {
    try {
      const res = await fetch('/api/reviews');
      const data = await res.json();
      setReviews(data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.comment || !form.rating) {
      toast.error(t('reviewRequiredError'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || t('reviewErrorGeneric'));
        return;
      }
      toast.success(data.status === 'pending' ? t('reviewPendingToast') : t('reviewPublishedToast'));
      setForm({ name: '', email: '', rating: 5, comment: '' });
      setShowForm(false);
      load();
    } catch {
      toast.error(t('reviewErrorGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section className="py-20 bg-muted/30 border-t">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">{t('reviewsTitle')}</h2>
          <p className="text-muted-foreground">{t('reviewsSubtitle')}</p>
          {avg && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <StarRow value={Math.round(avg)} />
              <span className="font-semibold">{avg}/5</span>
              <span className="text-sm text-muted-foreground">({reviews.length} {t('reviewsCount')})</span>
            </div>
          )}
        </div>

        {!loading && reviews.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 mb-10">
            {reviews.slice(0, 6).map((r) => (
              <div key={r.id} className="bg-card border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <Quote className="h-6 w-6 text-primary/30 mb-3" />
                <StarRow value={r.rating} size="h-4 w-4" />
                <p className="text-sm leading-relaxed mt-3 mb-4 text-foreground/80">"{r.comment}"</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{r.name}</span>
                  <span>{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && reviews.length === 0 && !showForm && (
          <p className="text-center text-muted-foreground mb-6">{t('reviewsEmpty')}</p>
        )}

        <div className="text-center">
          {!showForm ? (
            <Button onClick={() => setShowForm(true)} size="lg" variant="outline">
              <MessageSquarePlus className="h-4 w-4 mr-2" />
              {t('leaveReview')}
            </Button>
          ) : (
            <form onSubmit={submit} className="max-w-xl mx-auto bg-card border rounded-2xl p-6 text-left space-y-4 shadow-sm">
              <h3 className="text-xl font-semibold">{t('leaveReviewTitle')}</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="rev-name">{t('contactName')} *</Label>
                  <Input id="rev-name" value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} maxLength={80} required />
                </div>
                <div>
                  <Label htmlFor="rev-email">{t('contactEmail')} ({t('optional')})</Label>
                  <Input id="rev-email" type="email" value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} maxLength={200} />
                </div>
              </div>
              <div>
                <Label>{t('reviewRatingLabel')} *</Label>
                <div className="mt-2"><StarRow value={form.rating} onChange={(v) => setForm((s) => ({ ...s, rating: v }))} size="h-7 w-7" /></div>
              </div>
              <div>
                <Label htmlFor="rev-comment">{t('reviewCommentLabel')} *</Label>
                <Textarea id="rev-comment" value={form.comment} onChange={(e) => setForm((s) => ({ ...s, comment: e.target.value }))} rows={4} maxLength={1000} required />
                <p className="text-xs text-muted-foreground mt-1">{form.comment.length} / 1000</p>
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>{t('cancel')}</Button>
                <Button type="submit" disabled={submitting}>{submitting ? t('contactSending') : t('publish')}</Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
