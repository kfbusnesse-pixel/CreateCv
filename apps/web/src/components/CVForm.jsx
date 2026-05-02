
import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Sparkles, Upload, X, User } from 'lucide-react';
import { toast } from 'sonner';
import apiServerClient from '@/lib/apiServerClient.js';

const CVForm = ({ onCVGenerated, onPhotoChange, isGenerating, setIsGenerating, template = 'classic' }) => {
  const { language, t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    jobTitle: '',
    experience: '',
    skills: '',
    education: '',
    languages: '',
  });
  const [errors, setErrors] = useState({});
  const [apiKeyError, setApiKeyError] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const processPhotoFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (JPG, PNG, WEBP)');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image too large. Maximum size is 2 MB.');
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

  const handlePhotoChange = (e) => {
    processPhotoFile(e.target.files[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processPhotoFile(e.dataTransfer.files[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const removePhoto = () => {
    setPhotoPreview(null);
    if (onPhotoChange) onPhotoChange(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = t('fillRequired');
    } else if (formData.name.trim().length < 2) {
      newErrors.name = t('nameTooShort');
    }
    if (!formData.jobTitle.trim()) {
      newErrors.jobTitle = t('fillRequired');
    } else if (formData.jobTitle.trim().length < 2) {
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
          ...formData,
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
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold mb-1">{t('formTitle')}</h2>
        <p className="text-sm text-muted-foreground">* {t('fillRequired')}</p>
      </div>

      {apiKeyError && (
        <Alert variant="destructive" className="border-destructive/50 bg-destructive/5">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="font-semibold">Service temporarily unavailable</AlertTitle>
          <AlertDescription className="mt-1 text-sm">
            The AI service is not responding. Please try again in a few moments.
          </AlertDescription>
        </Alert>
      )}

      {/* Photo upload */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Label>{t('photoLabel')}</Label>
          <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
            {t('photoOptional')}
          </span>
        </div>

        {photoPreview ? (
          <div className="flex items-center gap-4 p-3 border border-border rounded-xl bg-muted/30">
            <img
              src={photoPreview}
              alt={t('photoPreview')}
              className="w-16 h-16 rounded-full object-cover border-2 border-primary/30 shadow-sm flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">Photo uploaded</p>
              <p className="text-xs text-muted-foreground">Will appear in your CV</p>
            </div>
            <button
              type="button"
              onClick={removePhoto}
              disabled={isGenerating}
              className="flex-shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              aria-label={t('photoRemove')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div
            onClick={() => !isGenerating && fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`relative flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
              isDragging
                ? 'border-primary bg-primary/5 scale-[1.01]'
                : 'border-border hover:border-primary/50 hover:bg-muted/40'
            } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              {isDragging ? (
                <Upload className="h-5 w-5 text-primary" />
              ) : (
                <User className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">{t('photoUpload')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t('photoFormats')}</p>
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
          aria-label={t('photoLabel')}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name">{t('fullName')} *</Label>
        <Input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder={t('fullNamePlaceholder')}
          disabled={isGenerating}
          className={errors.name ? 'border-destructive' : ''}
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="jobTitle">{t('jobTitle')} *</Label>
        <Input
          id="jobTitle"
          name="jobTitle"
          type="text"
          value={formData.jobTitle}
          onChange={handleChange}
          placeholder={t('jobTitlePlaceholder')}
          disabled={isGenerating}
          className={errors.jobTitle ? 'border-destructive' : ''}
        />
        {errors.jobTitle && <p className="text-xs text-destructive">{errors.jobTitle}</p>}
      </div>

      <div className="space-y-1.5">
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

      <div className="space-y-1.5">
        <Label htmlFor="skills">{t('skills')}</Label>
        <Input
          id="skills"
          name="skills"
          type="text"
          value={formData.skills}
          onChange={handleChange}
          placeholder={t('skillsPlaceholder')}
          disabled={isGenerating}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="education">{t('education')}</Label>
        <Textarea
          id="education"
          name="education"
          value={formData.education}
          onChange={handleChange}
          placeholder={t('educationPlaceholder')}
          disabled={isGenerating}
          rows={3}
          className="resize-none"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="languages">{t('languages')}</Label>
        <Input
          id="languages"
          name="languages"
          type="text"
          value={formData.languages}
          onChange={handleChange}
          placeholder={t('languagesPlaceholder')}
          disabled={isGenerating}
        />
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
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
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
