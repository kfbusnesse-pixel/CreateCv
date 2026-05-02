
import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Sparkles, Upload, X, User, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import apiServerClient from '@/lib/apiServerClient.js';

const COUNTRIES = ['countrySwiss', 'countryFrance', 'countryLuxembourg', 'countryCanada'];

const SectionTitle = ({ children }) => (
  <div className="flex items-center gap-2 pt-2">
    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{children}</span>
    <div className="flex-1 h-px bg-border" />
  </div>
);

const CVForm = ({ onCVGenerated, onPhotoChange, isGenerating, setIsGenerating, template = 'simple' }) => {
  const { language, t } = useLanguage();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    linkedin: '',
    jobTitle: '',
    targetCountry: 'countrySwiss',
    summary: '',
    experience: '',
    education: '',
    skills: '',
    languages: '',
    certifications: '',
  });
  const [errors, setErrors] = useState({});
  const [apiKeyError, setApiKeyError] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const processPhotoFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (JPG, PNG, WEBP)');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image too large — max 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result;
      setPhotoPreview(base64);
      if (onPhotoChange) onPhotoChange(base64);
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoChange = (e) => processPhotoFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processPhotoFile(e.dataTransfer.files[0]);
  };

  const removePhoto = () => {
    setPhotoPreview(null);
    if (onPhotoChange) onPhotoChange(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = t('nameTooShort');
    }
    if (!formData.email.trim()) {
      newErrors.email = t('emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = t('emailInvalid');
    }
    if (!formData.jobTitle.trim() || formData.jobTitle.trim().length < 2) {
      newErrors.jobTitle = t('jobTitleTooShort');
    }
    return newErrors;
  };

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
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          linkedin: formData.linkedin,
          jobTitle: formData.jobTitle,
          targetCountry: t(formData.targetCountry),
          summary: formData.summary,
          experience: formData.experience,
          education: formData.education,
          skills: formData.skills,
          languages: formData.languages,
          certifications: formData.certifications,
          language,
          template,
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to generate CV';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          if (response.status === 502 || response.status === 503) {
            errorMessage = 'API service unavailable. Please try again shortly.';
          }
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      if (data.success && data.cv) {
        onCVGenerated(data.cv);
        toast.success(t('cvGenerated'));
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('CV generation error:', error);
      const errMsg = error.message || '';
      if (
        errMsg.includes('API key') ||
        errMsg.includes('OPENAI') ||
        errMsg.includes('502') ||
        errMsg.includes('503') ||
        errMsg.includes('unavailable')
      ) {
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
          <AlertTitle className="font-semibold">Service temporairement indisponible</AlertTitle>
          <AlertDescription className="mt-1 text-sm">
            L'IA ne répond pas. Veuillez réessayer dans quelques instants.
          </AlertDescription>
        </Alert>
      )}

      {/* Photo upload */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Label>{t('photoLabel')}</Label>
          <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
            {t('photoOptional')}
          </span>
        </div>

        {photoPreview ? (
          <div className="flex items-center gap-3 p-3 border border-border rounded-xl bg-muted/30">
            <img
              src={photoPreview}
              alt={t('photoPreview')}
              className="w-14 h-14 rounded-full object-cover border-2 border-primary/30 flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">Photo ajoutée</p>
              <p className="text-xs text-muted-foreground">Incluse dans votre CV</p>
            </div>
            <button
              type="button"
              onClick={removePhoto}
              disabled={isGenerating}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div
            onClick={() => !isGenerating && fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
              isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/30'
            } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
              <User className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">{t('photoUpload')}</p>
              <p className="text-xs text-muted-foreground">{t('photoFormats')}</p>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhotoChange}
          disabled={isGenerating}
          className="hidden"
        />
      </div>

      {/* Section: Personal info */}
      <SectionTitle>{t('sectionPersonal')}</SectionTitle>

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 space-y-1">
          <Label htmlFor="name">{t('fullName')} *</Label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder={t('fullNamePlaceholder')}
            disabled={isGenerating}
            className={errors.name ? 'border-destructive' : ''}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="email">{t('email')} *</Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={t('emailPlaceholder')}
            disabled={isGenerating}
            className={errors.email ? 'border-destructive' : ''}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="phone">{t('phone')}</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder={t('phonePlaceholder')}
            disabled={isGenerating}
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="address">{t('address')}</Label>
          <Input
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder={t('addressPlaceholder')}
            disabled={isGenerating}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <Label htmlFor="linkedin">{t('linkedin')}</Label>
            <span className="text-[10px] text-muted-foreground">({t('linkedinOptional')})</span>
          </div>
          <Input
            id="linkedin"
            name="linkedin"
            value={formData.linkedin}
            onChange={handleChange}
            placeholder={t('linkedinPlaceholder')}
            disabled={isGenerating}
          />
        </div>
      </div>

      {/* Section: Professional */}
      <SectionTitle>{t('sectionProfessional')}</SectionTitle>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="jobTitle">{t('jobTitle')} *</Label>
          <Input
            id="jobTitle"
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleChange}
            placeholder={t('jobTitlePlaceholder')}
            disabled={isGenerating}
            className={errors.jobTitle ? 'border-destructive' : ''}
          />
          {errors.jobTitle && <p className="text-xs text-destructive">{errors.jobTitle}</p>}
        </div>

        {/* Custom country select */}
        <div className="space-y-1">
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
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, targetCountry: key }));
                      setCountryOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors ${
                      formData.targetCountry === key ? 'font-semibold text-primary bg-primary/5' : ''
                    }`}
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
        <Textarea
          id="summary"
          name="summary"
          value={formData.summary}
          onChange={handleChange}
          placeholder={t('summaryPlaceholder')}
          disabled={isGenerating}
          rows={3}
          className="resize-none"
        />
      </div>

      {/* Section: Background */}
      <SectionTitle>{t('sectionBackground')}</SectionTitle>

      <div className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="experience">{t('experience')}</Label>
          <Textarea
            id="experience"
            name="experience"
            value={formData.experience}
            onChange={handleChange}
            placeholder={t('experiencePlaceholder')}
            disabled={isGenerating}
            rows={4}
            className="resize-none"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="education">{t('education')}</Label>
          <Textarea
            id="education"
            name="education"
            value={formData.education}
            onChange={handleChange}
            placeholder={t('educationPlaceholder')}
            disabled={isGenerating}
            rows={2}
            className="resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="skills">{t('skills')}</Label>
            <Input
              id="skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder={t('skillsPlaceholder')}
              disabled={isGenerating}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="languages">{t('languages')}</Label>
            <Input
              id="languages"
              name="languages"
              value={formData.languages}
              onChange={handleChange}
              placeholder={t('languagesPlaceholder')}
              disabled={isGenerating}
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="certifications">{t('certifications')}</Label>
          <Input
            id="certifications"
            name="certifications"
            value={formData.certifications}
            onChange={handleChange}
            placeholder={t('certificationsPlaceholder')}
            disabled={isGenerating}
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={isGenerating}
        className="w-full gap-2 active:scale-[0.98] transition-all"
        size="lg"
      >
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
    </form>
  );
};

export default CVForm;
