import React, { createContext, useContext, useState, useMemo, ReactNode } from 'react';
import { CVFormData, CVResponse, ExperienceEntry, EducationEntry } from '@/lib/api';

const makeId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

const defaultForm: CVFormData = {
  name: '', jobTitle: '', email: '', phone: '',
  location: '', linkedin: '', github: '', portfolio: '',
  summary: '', skills: '', certifications: '',
  experience: [], education: [],
  targetCountry: 'Switzerland', language: 'EN', template: 'simple',
};

interface CVContextValue {
  form: CVFormData;
  setForm: React.Dispatch<React.SetStateAction<CVFormData>>;
  updateField: (key: keyof CVFormData, value: string) => void;
  addExperience: () => void;
  updateExperience: (id: string, key: keyof ExperienceEntry, value: string) => void;
  removeExperience: (id: string) => void;
  addEducation: () => void;
  updateEducation: (id: string, key: keyof EducationEntry, value: string) => void;
  removeEducation: (id: string) => void;
  generatedCV: CVResponse | null;
  setGeneratedCV: (cv: CVResponse | null) => void;
  photoUri: string | null;
  setPhotoUri: (uri: string | null) => void;
  cvLanguage: string;
  setCVLanguage: (lang: string) => void;
}

const CVContext = createContext<CVContextValue | null>(null);

export function CVProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<CVFormData>(defaultForm);
  const [generatedCV, setGeneratedCV] = useState<CVResponse | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cvLanguage, setCVLanguage] = useState('EN');

  const updateField = (key: keyof CVFormData, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const addExperience = () => {
    setForm(prev => ({
      ...prev,
      experience: [...prev.experience, { id: makeId(), company: '', position: '', period: '', description: '' }],
    }));
  };

  const updateExperience = (id: string, key: keyof ExperienceEntry, value: string) => {
    setForm(prev => ({
      ...prev,
      experience: prev.experience.map(e => e.id === id ? { ...e, [key]: value } : e),
    }));
  };

  const removeExperience = (id: string) => {
    setForm(prev => ({ ...prev, experience: prev.experience.filter(e => e.id !== id) }));
  };

  const addEducation = () => {
    setForm(prev => ({
      ...prev,
      education: [...prev.education, { id: makeId(), school: '', degree: '', year: '' }],
    }));
  };

  const updateEducation = (id: string, key: keyof EducationEntry, value: string) => {
    setForm(prev => ({
      ...prev,
      education: prev.education.map(e => e.id === id ? { ...e, [key]: value } : e),
    }));
  };

  const removeEducation = (id: string) => {
    setForm(prev => ({ ...prev, education: prev.education.filter(e => e.id !== id) }));
  };

  const value = useMemo(() => ({
    form, setForm, updateField,
    addExperience, updateExperience, removeExperience,
    addEducation, updateEducation, removeEducation,
    generatedCV, setGeneratedCV,
    photoUri, setPhotoUri,
    cvLanguage, setCVLanguage,
  }), [form, generatedCV, photoUri, cvLanguage]);

  return <CVContext.Provider value={value}>{children}</CVContext.Provider>;
}

export function useCV() {
  const ctx = useContext(CVContext);
  if (!ctx) throw new Error('useCV must be used within CVProvider');
  return ctx;
}
