
import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Sparkles, Camera, ChevronDown, FileUp, PenLine, RefreshCw, Trash2, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import CVImport from '@/components/CVImport.jsx';
import apiServerClient from '@/lib/apiServerClient.js';
import { COUNTRIES } from '@/lib/countries.js';

const SectionTitle = ({ children }) => (
  <div className="flex items-center gap-2 pt-1">
    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{children}</span>
    <div className="flex-1 h-px bg-border" />
  </div>
);

/* ── Searchable country combobox ─────────────────────────────── */
const CountryCombobox = ({ value, onChange, disabled }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const selected = COUNTRIES.find((c) => c.name === value);

  const filtered = query.trim()
    ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
    : COUNTRIES;

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleOpen = () => {
    if (disabled) return;
    setOpen(true);
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleSelect = (country) => {
    onChange(country.name);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={handleOpen}
        disabled={disabled}
        className="flex items-center justify-between w-full h-9 px-3 text-sm border border-input rounded-md bg-background hover:bg-muted/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="flex items-center gap-2 truncate">
          {selected ? (
            <>
              <span className="text-base leading-none">{selected.emoji}</span>
              <span className="truncate">{selected.name}</span>
            </>
          ) : (
            <span className="text-muted-foreground">Select a country…</span>
          )}
        </span>
        <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0 ml-1" />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-30 top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-xl overflow-hidden flex flex-col" style={{ maxHeight: '260px' }}>
          {/* Search input */}
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/30">
            <Search className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country…"
              className="flex-1 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} className="text-muted-foreground hover:text-foreground">
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* List */}
          <div className="overflow-y-auto flex-1">
            {filtered.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No country found</p>
            ) : (
              filtered.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => handleSelect(country)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-muted transition-colors text-left ${
                    country.name === value ? 'font-semibold text-primary bg-primary/5' : ''
                  }`}
                >
                  <span className="text-base leading-none flex-shrink-0">{country.emoji}</span>
                  <span>{country.name}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Main form ───────────────────────────────────────────────── */
const CVForm = ({ onCVGenerated, onPhotoChange, isGenerating, setIsGenerating, template = 'simple' }) => {
  const { language, t } = useLanguage();

  const emptyForm = {
    name: '', email: '', phone: '', address: '', linkedin: '',
    jobTitle: '', targetCountry: 'Switzerland', summary: '',
    experience: '', education: '', skills: '', languages: '', certifications: '',
    newActivities: '',
  };

  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [apiKeyError, setApiKeyError] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [mode, setMode] = useState('import');
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /* ── Photo ── */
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

  /* ── Import ── */
  const toStr = (v) => {
    if (!v) return '';
    if (typeof v === 'string') return v;
    if (Array.isArray(v)) return v.map((item) => (typeof item === 'object' ? Object.values(item).join(' ') : String(item))).join('\n');
    if (typeof v === 'object') return Object.values(v).join(' ');
    return String(v);
  };

  const handleDataExtracted = (data) => {
    setFormData((prev) => ({
      ...prev,
      name: toStr(data.name) || prev.name,
      email: toStr(data.email) || prev.email,
      phone: toStr(data.phone) || prev.phone,
      address: toStr(data.address) || prev.address,
      linkedin: toStr(data.linkedin) || prev.linkedin,
      jobTitle: toStr(data.jobTitle) || prev.jobTitle,
      summary: toStr(data.summary) || prev.summary,
      experience: toStr(data.experience) || prev.experience,
      education: toStr(data.education) || prev.education,
      skills: toStr(data.skills) || prev.skills,
      languages: toStr(data.languages) || prev.languages,
      certifications: toStr(data.certifications) || prev.certifications,
    }));
    // Stay in 'update' mode if user is updating; switch to 'manual' for plain import
    setMode((prev) => (prev === 'update' ? 'update' : 'manual'));
    toast.success(t('importSuccess'));
  };

  /* ── Validation ── */
  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) newErrors.name = t('nameTooShort');
    if (!formData.email.trim()) {
      newErrors.email = t('emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = t('emailInvalid');
    }
    if (!formData.jobTitle.trim() || formData.jobTitle.trim().length < 2) newErrors.jobTitle = t('jobTitleTooShort');
    if (!formData.targetCountry) newErrors.targetCountry = 'Please select a country';
    return newErrors;
  };

  /* ── Submit ── */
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
        // Save form data so the user can restore it later (e.g. after downloading the PDF)
        try {
          localStorage.setItem('curriculai_lastFormData', JSON.stringify({
            ...formData,
            savedAt: Date.now(),
          }));
        } catch {}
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

      {/* Mode toggle */}
      <div className="flex rounded-xl border border-border overflow-hidden">
        <button
          type="button"
          onClick={() => setMode('import')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
            mode === 'import' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'
          }`}
        >
          <FileUp className="h-4 w-4" />
          {t('importCV')}
        </button>
        <button
          type="button"
          onClick={() => setMode('update')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs sm:text-sm font-medium transition-colors border-l border-border ${
            mode === 'update' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'
          }`}
        >
          <RefreshCw className="h-4 w-4" />
          {t('updateCV')}
        </button>
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs sm:text-sm font-medium transition-colors border-l border-border ${
            mode === 'manual' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'
          }`}
        >
          <PenLine className="h-4 w-4" />
          {t('importFillManually')}
        </button>
      </div>

      {/* Import panel */}
      {mode === 'import' && (
        <>
          <CVImport onDataExtracted={handleDataExtracted} onSkip={() => setMode('manual')} />
          <p className="text-center text-xs text-muted-foreground pt-1">
            {t('importOrDivider')} —{' '}
            <button type="button" onClick={() => setMode('manual')} className="text-primary underline underline-offset-2 hover:no-underline">
              {t('importFillManually')}
            </button>
          </p>
        </>
      )}

      {/* Update panel — import existing CV then add new activities */}
      {mode === 'update' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
            <p className="text-xs text-foreground/80">
              <RefreshCw className="inline h-3 w-3 mr-1 -mt-0.5" />
              {t('updateCVDesc')}
            </p>
          </div>

          {!formData.name ? (
            <CVImport onDataExtracted={handleDataExtracted} onSkip={() => setMode('manual')} />
          ) : (
            <>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 flex items-start gap-2">
                <div className="flex-1 text-xs text-emerald-800">
                  <p className="font-medium">{t('updateCVLoaded')}</p>
                  <p className="text-emerald-700 mt-0.5">{formData.name} — {formData.jobTitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => { setFormData(emptyForm); setPhotoPreview(null); if (onPhotoChange) onPhotoChange(null); }}
                  className="text-xs text-emerald-700 underline hover:no-underline"
                >
                  {t('importReset')}
                </button>
              </div>

              <div className="space-y-1">
                <Label htmlFor="newActivities" className="font-semibold">
                  {t('newActivitiesLabel')}
                </Label>
                <Textarea
                  id="newActivities"
                  name="newActivities"
                  value={formData.newActivities}
                  onChange={handleChange}
                  placeholder={t('newActivitiesPlaceholder')}
                  disabled={isGenerating}
                  rows={6}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">{t('newActivitiesHint')}</p>
              </div>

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
                    <RefreshCw className="h-4 w-4" />
                    {t('updateCVButton')}
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                <button type="button" onClick={() => setMode('manual')} className="text-primary underline underline-offset-2 hover:no-underline">
                  {t('updateCVEditAll')}
                </button>
              </p>
            </>
          )}
        </div>
      )}

      {/* Manual form */}
      {mode === 'manual' && (
        <>
          {/* Profile card: avatar + name + job */}
          <div className="flex items-start gap-4 p-4 rounded-xl bg-muted/40 border border-border">
            <div className="flex-shrink-0">
              <div
                onClick={() => !isGenerating && fileInputRef.current?.click()}
                onDrop={(e) => { e.preventDefault(); processPhotoFile(e.dataTransfer.files[0]); }}
                onDragOver={(e) => e.preventDefault()}
                className={`relative w-20 h-20 rounded-full border-2 border-dashed flex items-center justify-center cursor-pointer group transition-all overflow-hidden ${
                  photoPreview ? 'border-transparent' : 'border-border hover:border-primary/60 bg-background hover:bg-primary/5'
                } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {photoPreview ? (
                  <>
                    <img src={photoPreview} alt={t('photoPreview')} className="w-full h-full object-cover rounded-full" />
                    <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Camera className="h-5 w-5 text-white" />
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-1 text-muted-foreground group-hover:text-primary transition-colors">
                    <Camera className="h-6 w-6" />
                    <span className="text-[9px] font-medium text-center leading-tight">{t('photoOptional')}</span>
                  </div>
                )}
              </div>
              {photoPreview && (
                <button type="button" onClick={removePhoto} disabled={isGenerating}
                  className="mt-1.5 w-full flex items-center justify-center gap-1 text-[10px] text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="h-3 w-3" />{t('photoRemove')}
                </button>
              )}
            </div>

            <div className="flex-1 space-y-2 min-w-0">
              <div className="space-y-1">
                <Label htmlFor="name" className="text-xs">{t('fullName')} *</Label>
                <Input id="name" name="name" value={formData.name} onChange={handleChange}
                  placeholder={t('fullNamePlaceholder')} disabled={isGenerating}
                  className={`h-9 ${errors.name ? 'border-destructive' : ''}`} />
                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="jobTitle" className="text-xs">{t('jobTitle')} *</Label>
                <Input id="jobTitle" name="jobTitle" value={formData.jobTitle} onChange={handleChange}
                  placeholder={t('jobTitlePlaceholder')} disabled={isGenerating}
                  className={`h-9 ${errors.jobTitle ? 'border-destructive' : ''}`} />
                {errors.jobTitle && <p className="text-xs text-destructive">{errors.jobTitle}</p>}
              </div>
            </div>
          </div>

          <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp"
            onChange={(e) => processPhotoFile(e.target.files[0])} disabled={isGenerating} className="hidden" />

          {/* Personal info */}
          <SectionTitle>{t('sectionPersonal')}</SectionTitle>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="email">{t('email')} *</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange}
                placeholder={t('emailPlaceholder')} disabled={isGenerating}
                className={errors.email ? 'border-destructive' : ''} />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone">{t('phone')}</Label>
              <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange}
                placeholder={t('phonePlaceholder')} disabled={isGenerating} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="address">{t('address')}</Label>
              <Input id="address" name="address" value={formData.address} onChange={handleChange}
                placeholder={t('addressPlaceholder')} disabled={isGenerating} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="linkedin">{t('linkedin')}</Label>
              <Input id="linkedin" name="linkedin" value={formData.linkedin} onChange={handleChange}
                placeholder={t('linkedinPlaceholder')} disabled={isGenerating} />
            </div>
          </div>

          {/* Professional */}
          <SectionTitle>{t('sectionProfessional')}</SectionTitle>

          {/* Country selector — full width, prominent */}
          <div className="space-y-1.5">
            <Label htmlFor="targetCountry" className="flex items-center gap-1.5">
              {t('targetCountry')} *
              <span className="text-[10px] font-normal text-muted-foreground">(adapts CV format to local standards)</span>
            </Label>
            <CountryCombobox
              value={formData.targetCountry}
              onChange={(name) => {
                setFormData((prev) => ({ ...prev, targetCountry: name }));
                if (errors.targetCountry) setErrors((prev) => ({ ...prev, targetCountry: '' }));
              }}
              disabled={isGenerating}
            />
            {errors.targetCountry && <p className="text-xs text-destructive">{errors.targetCountry}</p>}
          </div>

          <div className="space-y-1">
            <Label htmlFor="summary">{t('summary')}</Label>
            <Textarea id="summary" name="summary" value={formData.summary} onChange={handleChange}
              placeholder={t('summaryPlaceholder')} disabled={isGenerating} rows={3} className="resize-none" />
          </div>

          {/* Background */}
          <SectionTitle>{t('sectionBackground')}</SectionTitle>

          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="experience">{t('experience')}</Label>
              <Textarea id="experience" name="experience" value={formData.experience} onChange={handleChange}
                placeholder={t('experiencePlaceholder')} disabled={isGenerating} rows={4} className="resize-none" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="education">{t('education')}</Label>
              <Textarea id="education" name="education" value={formData.education} onChange={handleChange}
                placeholder={t('educationPlaceholder')} disabled={isGenerating} rows={2} className="resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="skills">{t('skills')}</Label>
                <Input id="skills" name="skills" value={formData.skills} onChange={handleChange}
                  placeholder={t('skillsPlaceholder')} disabled={isGenerating} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="languages">{t('languages')}</Label>
                <Input id="languages" name="languages" value={formData.languages} onChange={handleChange}
                  placeholder={t('languagesPlaceholder')} disabled={isGenerating} />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="certifications">{t('certifications')}</Label>
              <Input id="certifications" name="certifications" value={formData.certifications} onChange={handleChange}
                placeholder={t('certificationsPlaceholder')} disabled={isGenerating} />
            </div>
          </div>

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
    </form>
  );
};

export default CVForm;
