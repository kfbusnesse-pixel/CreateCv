
import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Sparkles, X, Camera, ChevronDown, FileUp, PenLine, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import CVImport from '@/components/CVImport.jsx';
import apiServerClient from '@/lib/apiServerClient.js';

const COUNTRIES = ['countrySwiss', 'countryFrance', 'countryLuxembourg', 'countryCanada'];

const SectionTitle = ({ children }) => (
  <div className="flex items-center gap-2 pt-1">
    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{children}</span>
    <div className="flex-1 h-px bg-border" />
  </div>
);

const CVForm = ({ onCVGenerated, onPhotoChange, isGenerating, setIsGenerating, template = 'simple' }) => {
  const { language, t } = useLanguage();

  const emptyForm = {
    name: '', email: '', phone: '', address: '', linkedin: '',
    jobTitle: '', targetCountry: 'countrySwiss', summary: '',
    experience: '', education: '', skills: '', languages: '', certifications: '',
  };

  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [apiKeyError, setApiKeyError] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [countryOpen, setCountryOpen] = useState(false);
  const [mode, setMode] = useState('import'); // 'import' | 'manual'
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /* ── Photo handling ─────────────────────────────────────────── */
  const processPhotoFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Image only (JPG, PNG, WEBP)'); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error('Max 2 MB'); return; }
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotoPreview(e.target.result);
      if (onPhotoChange) onPhotoChange(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = (e) => {
    e.stopPropagation();
    setPhotoPreview(null);
    if (onPhotoChange) onPhotoChange(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  /* ── Import callback ─────────────────────────────────────────── */
  const handleDataExtracted = (data) => {
    setFormData((prev) => ({
      ...prev,
      name: data.name || prev.name,
      email: data.email || prev.email,
      phone: data.phone || prev.phone,
      address: data.address || prev.address,
      linkedin: data.linkedin || prev.linkedin,
      jobTitle: data.jobTitle || prev.jobTitle,
      summary: data.summary || prev.summary,
      experience: data.experience || prev.experience,
      education: data.education || prev.education,
      skills: data.skills || prev.skills,
      languages: data.languages || prev.languages,
      certifications: data.certifications || prev.certifications,
    }));
    setMode('manual');
    toast.success(t('importSuccess'));
  };

  /* ── Validation ──────────────────────────────────────────────── */
  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) newErrors.name = t('nameTooShort');
    if (!formData.email.trim()) {
      newErrors.email = t('emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = t('emailInvalid');
    }
    if (!formData.jobTitle.trim() || formData.jobTitle.trim().length < 2) newErrors.jobTitle = t('jobTitleTooShort');
    return newErrors;
  };

  /* ── Submit ──────────────────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiKeyError(false);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error(t('fillRequired'));
      return;
    }

    setIsGenerating(true);
    try {
      const response = await apiServerClient.fetch('/generate-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          targetCountry: t(formData.targetCountry),
          language,
          template,
        }),
      });

      if (!response.ok) {
        let msg = 'Failed to generate CV';
        try { const d = await response.json(); msg = d.error || msg; } catch {}
        throw new Error(msg);
      }

      const data = await response.json();
      if (data.success && data.cv) {
        onCVGenerated(data.cv);
        toast.success(t('cvGenerated'));
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      const errMsg = error.message || '';
      if (errMsg.includes('API key') || errMsg.includes('OPENAI') || errMsg.includes('502') || errMsg.includes('unavailable')) {
        setApiKeyError(true);
      } else {
        toast.error(t('errorGenerating'));
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold mb-0.5">{t('formTitle')}</h2>
        <p className="text-xs text-muted-foreground">* {t('fillRequired')}</p>
      </div>

      {apiKeyError && (
        <Alert variant="destructive" className="border-destructive/50 bg-destructive/5">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="font-semibold">Service indisponible</AlertTitle>
          <AlertDescription className="mt-1 text-sm">L'IA ne répond pas. Veuillez réessayer.</AlertDescription>
        </Alert>
      )}

      {/* ── Mode toggle ── */}
      <div className="flex rounded-xl border border-border overflow-hidden">
        <button
          type="button"
          onClick={() => setMode('import')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors ${
            mode === 'import'
              ? 'bg-primary text-primary-foreground'
              : 'bg-background text-muted-foreground hover:bg-muted'
          }`}
        >
          <FileUp className="h-4 w-4" />
          {t('importCV')}
        </button>
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors border-l border-border ${
            mode === 'manual'
              ? 'bg-primary text-primary-foreground'
              : 'bg-background text-muted-foreground hover:bg-muted'
          }`}
        >
          <PenLine className="h-4 w-4" />
          {t('importFillManually')}
        </button>
      </div>

      {/* ── Import panel ── */}
      {mode === 'import' && (
        <CVImport
          onDataExtracted={handleDataExtracted}
          onSkip={() => setMode('manual')}
        />
      )}

      {/* ── Manual form ── */}
      {mode === 'manual' && (
        <>
          {/* ── Profile header: photo + name + job title ── */}
          <div className="flex items-start gap-4 p-4 rounded-xl bg-muted/40 border border-border">
            {/* Avatar zone */}
            <div className="flex-shrink-0">
              <div
                onClick={() => !isGenerating && fileInputRef.current?.click()}
                onDrop={(e) => { e.preventDefault(); processPhotoFile(e.dataTransfer.files[0]); }}
                onDragOver={(e) => e.preventDefault()}
                title={photoPreview ? t('photoPreview') : t('photoUpload')}
                className={`relative w-20 h-20 rounded-full border-2 border-dashed flex items-center justify-center cursor-pointer group transition-all overflow-hidden ${
                  photoPreview
                    ? 'border-transparent'
                    : 'border-border hover:border-primary/60 bg-background hover:bg-primary/5'
                } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {photoPreview ? (
                  <>
                    <img
                      src={photoPreview}
                      alt={t('photoPreview')}
                      className="w-full h-full object-cover rounded-full"
                    />
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Camera className="h-5 w-5 text-white" />
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-1 text-muted-foreground group-hover:text-primary transition-colors">
                    <Camera className="h-6 w-6" />
                    <span className="text-[9px] font-medium text-center leading-tight">
                      {t('photoOptional')}
                    </span>
                  </div>
                )}
              </div>

              {/* Remove button */}
              {photoPreview && (
                <button
                  type="button"
                  onClick={removePhoto}
                  disabled={isGenerating}
                  className="mt-1.5 w-full flex items-center justify-center gap-1 text-[10px] text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                  {t('photoRemove')}
                </button>
              )}
            </div>

            {/* Name + Job title stacked */}
            <div className="flex-1 space-y-2 min-w-0">
              <div className="space-y-1">
                <Label htmlFor="name" className="text-xs">{t('fullName')} *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t('fullNamePlaceholder')}
                  disabled={isGenerating}
                  className={`h-9 ${errors.name ? 'border-destructive' : ''}`}
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="jobTitle" className="text-xs">{t('jobTitle')} *</Label>
                <Input
                  id="jobTitle"
                  name="jobTitle"
                  value={formData.jobTitle}
                  onChange={handleChange}
                  placeholder={t('jobTitlePlaceholder')}
                  disabled={isGenerating}
                  className={`h-9 ${errors.jobTitle ? 'border-destructive' : ''}`}
                />
                {errors.jobTitle && <p className="text-xs text-destructive">{errors.jobTitle}</p>}
              </div>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => processPhotoFile(e.target.files[0])}
            disabled={isGenerating}
            className="hidden"
          />

          {/* Personal info */}
          <SectionTitle>{t('sectionPersonal')}</SectionTitle>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="email">{t('email')} *</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder={t('emailPlaceholder')} disabled={isGenerating} className={errors.email ? 'border-destructive' : ''} />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="phone">{t('phone')}</Label>
              <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder={t('phonePlaceholder')} disabled={isGenerating} />
            </div>

            <div className="space-y-1">
              <Label htmlFor="address">{t('address')}</Label>
              <Input id="address" name="address" value={formData.address} onChange={handleChange} placeholder={t('addressPlaceholder')} disabled={isGenerating} />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <Label htmlFor="linkedin">{t('linkedin')}</Label>
                <span className="text-[10px] text-muted-foreground">({t('linkedinOptional')})</span>
              </div>
              <Input id="linkedin" name="linkedin" value={formData.linkedin} onChange={handleChange} placeholder={t('linkedinPlaceholder')} disabled={isGenerating} />
            </div>
          </div>

          {/* Professional */}
          <SectionTitle>{t('sectionProfessional')}</SectionTitle>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1 col-span-2 sm:col-span-1">
              <Label>{t('targetCountry')}</Label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCountryOpen((v) => !v)}
                  disabled={isGenerating}
                  className="flex items-center justify-between w-full h-9 px-3 text-sm border border-input rounded-md bg-background hover:bg-muted/40 transition-colors disabled:opacity-50"
                >
                  <span>{t(formData.targetCountry)}</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
                {countryOpen && (
                  <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-popover border border-border rounded-md shadow-lg overflow-hidden">
                    {COUNTRIES.map((key) => (
                      <button key={key} type="button"
                        onClick={() => { setFormData((p) => ({ ...p, targetCountry: key })); setCountryOpen(false); }}
                        className={`w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors ${formData.targetCountry === key ? 'font-semibold text-primary bg-primary/5' : ''}`}
                      >
                        {t(key)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="summary">{t('summary')}</Label>
            <Textarea id="summary" name="summary" value={formData.summary} onChange={handleChange} placeholder={t('summaryPlaceholder')} disabled={isGenerating} rows={3} className="resize-none" />
          </div>

          {/* Background */}
          <SectionTitle>{t('sectionBackground')}</SectionTitle>

          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="experience">{t('experience')}</Label>
              <Textarea id="experience" name="experience" value={formData.experience} onChange={handleChange} placeholder={t('experiencePlaceholder')} disabled={isGenerating} rows={4} className="resize-none" />
            </div>

            <div className="space-y-1">
              <Label htmlFor="education">{t('education')}</Label>
              <Textarea id="education" name="education" value={formData.education} onChange={handleChange} placeholder={t('educationPlaceholder')} disabled={isGenerating} rows={2} className="resize-none" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="skills">{t('skills')}</Label>
                <Input id="skills" name="skills" value={formData.skills} onChange={handleChange} placeholder={t('skillsPlaceholder')} disabled={isGenerating} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="languages">{t('languages')}</Label>
                <Input id="languages" name="languages" value={formData.languages} onChange={handleChange} placeholder={t('languagesPlaceholder')} disabled={isGenerating} />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="certifications">{t('certifications')}</Label>
              <Input id="certifications" name="certifications" value={formData.certifications} onChange={handleChange} placeholder={t('certificationsPlaceholder')} disabled={isGenerating} />
            </div>
          </div>

          {/* Generate button */}
          <Button type="submit" disabled={isGenerating} className="w-full gap-2 active:scale-[0.98] transition-all" size="lg">
            {isGenerating ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {t('generating')}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {t('generateButton')}
              </>
            )}
          </Button>
        </>
      )}

      {/* Import mode footer */}
      {mode === 'import' && (
        <p className="text-center text-xs text-muted-foreground pt-1">
          {t('importOrDivider')} —{' '}
          <button type="button" onClick={() => setMode('manual')} className="text-primary underline underline-offset-2 hover:no-underline">
            {t('importFillManually')}
          </button>
        </p>
      )}
    </form>
  );
};

export default CVForm;
