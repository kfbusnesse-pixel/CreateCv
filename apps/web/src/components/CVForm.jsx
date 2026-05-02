
import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import apiServerClient from '@/lib/apiServerClient.js';

const CVForm = ({ onCVGenerated, isGenerating, setIsGenerating }) => {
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = t('fillRequired');
    if (!formData.jobTitle.trim()) newErrors.jobTitle = t('fillRequired');
    if (formData.name.trim().length < 2) newErrors.name = 'Name too short';
    if (formData.jobTitle.trim().length < 2) newErrors.jobTitle = 'Job title too short';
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
          language: language,
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to generate CV';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (parseError) {
          if (response.status === 502) {
            errorMessage = 'OPENAI_API_KEY might be missing causing server to fail.';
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
      
      // Check if error is related to missing OpenAI API Key
      const errMsg = error.message || '';
      if (
        errMsg.includes('OpenAI API key') || 
        errMsg.includes('OPENAI_API_KEY') ||
        errMsg.includes('502')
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-6">{t('formTitle')}</h2>
      </div>

      {apiKeyError && (
        <Alert variant="destructive" className="mb-6 border-destructive/50 bg-destructive/10 text-destructive">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle className="text-lg font-semibold ml-2">Configuration Required</AlertTitle>
          <AlertDescription className="ml-2 mt-3 text-sm leading-relaxed text-foreground">
            OpenAI API key is not configured. To use the CV Generator, please:
            <ol className="list-decimal ml-5 mt-2 space-y-1 font-medium">
              <li>Go to Horizons Settings &rarr; Environment Variables</li>
              <li>Add <strong className="font-bold text-destructive">OPENAI_API_KEY</strong> with your OpenAI API key value</li>
              <li>Reload the application</li>
            </ol>
            <p className="mt-3 font-medium">After adding the key, the CV Generator will work without any code changes needed.</p>
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">{t('fullName')} *</Label>
        <Input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder={t('fullNamePlaceholder')}
          disabled={isGenerating}
          className="transition-all duration-200"
        />
        {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="jobTitle">{t('jobTitle')} *</Label>
        <Input
          id="jobTitle"
          name="jobTitle"
          type="text"
          value={formData.jobTitle}
          onChange={handleChange}
          placeholder={t('jobTitlePlaceholder')}
          disabled={isGenerating}
          className="transition-all duration-200"
        />
        {errors.jobTitle && <p className="text-sm text-destructive">{errors.jobTitle}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="experience">{t('experience')}</Label>
        <Textarea
          id="experience"
          name="experience"
          value={formData.experience}
          onChange={handleChange}
          placeholder={t('experiencePlaceholder')}
          disabled={isGenerating}
          rows={4}
          className="transition-all duration-200 resize-none"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skills">{t('skills')}</Label>
        <Input
          id="skills"
          name="skills"
          type="text"
          value={formData.skills}
          onChange={handleChange}
          placeholder={t('skillsPlaceholder')}
          disabled={isGenerating}
          className="transition-all duration-200"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="education">{t('education')}</Label>
        <Textarea
          id="education"
          name="education"
          value={formData.education}
          onChange={handleChange}
          placeholder={t('educationPlaceholder')}
          disabled={isGenerating}
          rows={3}
          className="transition-all duration-200 resize-none"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="languages">{t('languages')}</Label>
        <Input
          id="languages"
          name="languages"
          type="text"
          value={formData.languages}
          onChange={handleChange}
          placeholder={t('languagesPlaceholder')}
          disabled={isGenerating}
          className="transition-all duration-200"
        />
      </div>

      <Button
        type="submit"
        disabled={isGenerating}
        className="w-full transition-all duration-200 active:scale-[0.98]"
      >
        {isGenerating ? t('generating') : t('generateButton')}
      </Button>
    </form>
  );
};

export default CVForm;
