import React, { createContext, useContext, useState, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Lang = 'EN' | 'FR' | 'ES' | 'AR';

const translations: Record<Lang, Record<string, string>> = {
  EN: {
    home: 'Home', generate: 'Generate', pricing: 'Pricing', settings: 'Settings',
    heroTitle: 'Your Professional CV,\nCreated by AI',
    heroSubtitle: 'Generate a tailored, professional CV in seconds using the power of artificial intelligence.',
    startCta: 'Create My CV',
    howItWorks: 'How It Works',
    step1Title: 'Choose a Template', step1Desc: 'Pick from 4 professional styles',
    step2Title: 'Fill Your Details', step2Desc: 'Add your experience and skills',
    step3Title: 'Generate & Download', step3Desc: 'AI crafts your perfect CV',
    templateSelect: 'Choose Template',
    templateSimple: 'Simple', templateProfessional: 'Professional',
    templatePremium: 'Premium', templatePremiumCover: 'Premium + Cover Letter',
    personalInfo: 'Personal Information',
    namePlaceholder: 'Full Name', jobTitlePlaceholder: 'Job Title',
    emailPlaceholder: 'Email', phonePlaceholder: 'Phone',
    locationPlaceholder: 'Location', linkedinPlaceholder: 'LinkedIn URL',
    professionalInfo: 'Professional Details',
    targetCountry: 'Target Country', summaryPlaceholder: 'Professional Summary',
    experience: 'Experience', education: 'Education', skills: 'Skills',
    companyPlaceholder: 'Company', positionPlaceholder: 'Position',
    periodPlaceholder: 'e.g. 2021-2024', descriptionPlaceholder: 'Description',
    schoolPlaceholder: 'School / University', degreePlaceholder: 'Degree / Field',
    yearPlaceholder: 'Year', skillsPlaceholder: 'Skills (comma separated)',
    certificationsPlaceholder: 'Certifications',
    addExperience: 'Add Experience', addEducation: 'Add Education',
    generateBtn: 'Generate My CV', generating: 'Generating...',
    next: 'Next', back: 'Back',
    preview: 'CV Preview', payAndDownload: 'Pay & Download',
    editCV: 'Edit CV',
    pricingTitle: 'Simple Pricing',
    pricingSubtitle: 'One-time payment, no subscription',
    oneTimePayment: 'One-time payment',
    settingsTitle: 'Settings', language: 'Language',
    about: 'About CurriculAI',
    aboutDesc: 'AI-powered CV generator with professional templates and 4 languages support.',
    privacy: 'Privacy Policy', terms: 'Terms of Service',
    version: 'Version', importCV: 'Import CV',
    importDesc: 'Import an existing CV to prefill your form',
    pickFile: 'Pick a File', pickPhoto: 'Pick a Photo',
    addPhoto: 'Add Photo', changePhoto: 'Change Photo',
    errorGenerating: 'Error generating CV. Please try again.',
    errorExtracting: 'Error extracting CV. Please try again.',
    fillRequired: 'Please fill in your name and job title.',
    lang_en: 'English', lang_fr: 'Français', lang_es: 'Español', lang_ar: 'العربية',
    selectLanguage: 'CV Language',
  },
  FR: {
    home: 'Accueil', generate: 'Générer', pricing: 'Tarifs', settings: 'Paramètres',
    heroTitle: 'Votre CV Professionnel,\nCréé par l\'IA',
    heroSubtitle: 'Générez un CV professionnel et personnalisé en quelques secondes grâce à l\'intelligence artificielle.',
    startCta: 'Créer Mon CV',
    howItWorks: 'Comment ça marche',
    step1Title: 'Choisir un modèle', step1Desc: 'Parmi 4 styles professionnels',
    step2Title: 'Remplir vos infos', step2Desc: 'Ajoutez votre expérience',
    step3Title: 'Générer et télécharger', step3Desc: "L'IA crée votre CV parfait",
    templateSelect: 'Choisir un modèle',
    templateSimple: 'Simple', templateProfessional: 'Professionnel',
    templatePremium: 'Premium', templatePremiumCover: 'Premium + Lettre de motivation',
    personalInfo: 'Informations personnelles',
    namePlaceholder: 'Nom complet', jobTitlePlaceholder: 'Titre du poste',
    emailPlaceholder: 'Email', phonePlaceholder: 'Téléphone',
    locationPlaceholder: 'Localisation', linkedinPlaceholder: 'URL LinkedIn',
    professionalInfo: 'Informations professionnelles',
    targetCountry: 'Pays cible', summaryPlaceholder: 'Résumé professionnel',
    experience: 'Expérience', education: 'Formation', skills: 'Compétences',
    companyPlaceholder: 'Entreprise', positionPlaceholder: 'Poste',
    periodPlaceholder: 'ex. 2021-2024', descriptionPlaceholder: 'Description',
    schoolPlaceholder: 'École / Université', degreePlaceholder: 'Diplôme / Domaine',
    yearPlaceholder: 'Année', skillsPlaceholder: 'Compétences (séparées par virgule)',
    certificationsPlaceholder: 'Certifications',
    addExperience: 'Ajouter une expérience', addEducation: 'Ajouter une formation',
    generateBtn: 'Générer mon CV', generating: 'Génération en cours...',
    next: 'Suivant', back: 'Retour',
    preview: 'Aperçu du CV', payAndDownload: 'Payer et télécharger',
    editCV: 'Modifier le CV',
    pricingTitle: 'Tarification simple',
    pricingSubtitle: 'Paiement unique, sans abonnement',
    oneTimePayment: 'Paiement unique',
    settingsTitle: 'Paramètres', language: 'Langue',
    about: 'À propos de CurriculAI',
    aboutDesc: 'Générateur de CV propulsé par l\'IA avec 4 langues et templates professionnels.',
    privacy: 'Politique de confidentialité', terms: 'Conditions d\'utilisation',
    version: 'Version', importCV: 'Importer un CV',
    importDesc: 'Importez un CV existant pour préremplir le formulaire',
    pickFile: 'Choisir un fichier', pickPhoto: 'Choisir une photo',
    addPhoto: 'Ajouter une photo', changePhoto: 'Changer la photo',
    errorGenerating: 'Erreur lors de la génération. Veuillez réessayer.',
    errorExtracting: 'Erreur lors de l\'extraction. Veuillez réessayer.',
    fillRequired: 'Veuillez remplir votre nom et titre du poste.',
    lang_en: 'English', lang_fr: 'Français', lang_es: 'Español', lang_ar: 'العربية',
    selectLanguage: 'Langue du CV',
  },
  ES: {
    home: 'Inicio', generate: 'Generar', pricing: 'Precios', settings: 'Ajustes',
    heroTitle: 'Tu CV Profesional,\nCreado por IA',
    heroSubtitle: 'Genera un CV profesional y personalizado en segundos gracias a la inteligencia artificial.',
    startCta: 'Crear Mi CV',
    howItWorks: 'Cómo funciona',
    step1Title: 'Elige plantilla', step1Desc: '4 estilos profesionales',
    step2Title: 'Rellena tus datos', step2Desc: 'Añade tu experiencia',
    step3Title: 'Genera y descarga', step3Desc: 'La IA crea tu CV perfecto',
    templateSelect: 'Elegir plantilla',
    templateSimple: 'Simple', templateProfessional: 'Profesional',
    templatePremium: 'Premium', templatePremiumCover: 'Premium + Carta',
    personalInfo: 'Información personal',
    namePlaceholder: 'Nombre completo', jobTitlePlaceholder: 'Título del puesto',
    emailPlaceholder: 'Email', phonePlaceholder: 'Teléfono',
    locationPlaceholder: 'Ubicación', linkedinPlaceholder: 'URL LinkedIn',
    professionalInfo: 'Detalles profesionales',
    targetCountry: 'País objetivo', summaryPlaceholder: 'Resumen profesional',
    experience: 'Experiencia', education: 'Educación', skills: 'Habilidades',
    companyPlaceholder: 'Empresa', positionPlaceholder: 'Puesto',
    periodPlaceholder: 'ej. 2021-2024', descriptionPlaceholder: 'Descripción',
    schoolPlaceholder: 'Escuela / Universidad', degreePlaceholder: 'Título / Campo',
    yearPlaceholder: 'Año', skillsPlaceholder: 'Habilidades (separadas por coma)',
    certificationsPlaceholder: 'Certificaciones',
    addExperience: 'Añadir experiencia', addEducation: 'Añadir educación',
    generateBtn: 'Generar mi CV', generating: 'Generando...',
    next: 'Siguiente', back: 'Atrás',
    preview: 'Vista previa del CV', payAndDownload: 'Pagar y descargar',
    editCV: 'Editar CV',
    pricingTitle: 'Precios simples',
    pricingSubtitle: 'Pago único, sin suscripción',
    oneTimePayment: 'Pago único',
    settingsTitle: 'Ajustes', language: 'Idioma',
    about: 'Acerca de CurriculAI',
    aboutDesc: 'Generador de CV con IA y 4 idiomas disponibles.',
    privacy: 'Política de privacidad', terms: 'Términos de servicio',
    version: 'Versión', importCV: 'Importar CV',
    importDesc: 'Importa un CV existente para prellenar el formulario',
    pickFile: 'Elegir archivo', pickPhoto: 'Elegir foto',
    addPhoto: 'Añadir foto', changePhoto: 'Cambiar foto',
    errorGenerating: 'Error al generar el CV. Inténtalo de nuevo.',
    errorExtracting: 'Error al extraer el CV. Inténtalo de nuevo.',
    fillRequired: 'Por favor rellena tu nombre y título del puesto.',
    lang_en: 'English', lang_fr: 'Français', lang_es: 'Español', lang_ar: 'العربية',
    selectLanguage: 'Idioma del CV',
  },
  AR: {
    home: 'الرئيسية', generate: 'إنشاء', pricing: 'الأسعار', settings: 'الإعدادات',
    heroTitle: 'سيرتك الذاتية المهنية،\nمُنشأة بالذكاء الاصطناعي',
    heroSubtitle: 'أنشئ سيرة ذاتية احترافية ومخصصة في ثوانٍ بقوة الذكاء الاصطناعي.',
    startCta: 'إنشاء سيرتي الذاتية',
    howItWorks: 'كيف يعمل',
    step1Title: 'اختر قالباً', step1Desc: '4 أنماط احترافية',
    step2Title: 'أدخل بياناتك', step2Desc: 'أضف خبرتك ومهاراتك',
    step3Title: 'أنشئ وحمّل', step3Desc: 'الذكاء الاصطناعي يصنع سيرتك',
    templateSelect: 'اختر القالب',
    templateSimple: 'بسيط', templateProfessional: 'احترافي',
    templatePremium: 'مميز', templatePremiumCover: 'مميز + خطاب تغطية',
    personalInfo: 'المعلومات الشخصية',
    namePlaceholder: 'الاسم الكامل', jobTitlePlaceholder: 'المسمى الوظيفي',
    emailPlaceholder: 'البريد الإلكتروني', phonePlaceholder: 'رقم الهاتف',
    locationPlaceholder: 'الموقع', linkedinPlaceholder: 'رابط LinkedIn',
    professionalInfo: 'التفاصيل المهنية',
    targetCountry: 'الدولة المستهدفة', summaryPlaceholder: 'الملخص المهني',
    experience: 'الخبرة', education: 'التعليم', skills: 'المهارات',
    companyPlaceholder: 'الشركة', positionPlaceholder: 'المنصب',
    periodPlaceholder: 'مثال: 2021-2024', descriptionPlaceholder: 'الوصف',
    schoolPlaceholder: 'المدرسة / الجامعة', degreePlaceholder: 'الشهادة / التخصص',
    yearPlaceholder: 'السنة', skillsPlaceholder: 'المهارات (مفصولة بفواصل)',
    certificationsPlaceholder: 'الشهادات',
    addExperience: 'إضافة خبرة', addEducation: 'إضافة تعليم',
    generateBtn: 'إنشاء سيرتي الذاتية', generating: 'جارٍ الإنشاء...',
    next: 'التالي', back: 'رجوع',
    preview: 'معاينة السيرة الذاتية', payAndDownload: 'الدفع والتنزيل',
    editCV: 'تعديل السيرة',
    pricingTitle: 'أسعار بسيطة',
    pricingSubtitle: 'دفع مرة واحدة، بدون اشتراك',
    oneTimePayment: 'دفع مرة واحدة',
    settingsTitle: 'الإعدادات', language: 'اللغة',
    about: 'عن CurriculAI',
    aboutDesc: 'منشئ السيرة الذاتية بالذكاء الاصطناعي مع 4 لغات وقوالب احترافية.',
    privacy: 'سياسة الخصوصية', terms: 'شروط الخدمة',
    version: 'الإصدار', importCV: 'استيراد سيرة ذاتية',
    importDesc: 'استورد سيرة ذاتية موجودة لملء النموذج',
    pickFile: 'اختر ملفاً', pickPhoto: 'اختر صورة',
    addPhoto: 'إضافة صورة', changePhoto: 'تغيير الصورة',
    errorGenerating: 'خطأ في الإنشاء. يرجى المحاولة مرة أخرى.',
    errorExtracting: 'خطأ في الاستخراج. يرجى المحاولة مرة أخرى.',
    fillRequired: 'يرجى ملء اسمك والمسمى الوظيفي.',
    lang_en: 'English', lang_fr: 'Français', lang_es: 'Español', lang_ar: 'العربية',
    selectLanguage: 'لغة السيرة الذاتية',
  },
};

interface LanguageContextValue {
  language: Lang;
  setLanguage: (lang: Lang) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Lang>('EN');

  const setLanguage = async (lang: Lang) => {
    setLanguageState(lang);
    try { await AsyncStorage.setItem('curricul_language', lang); } catch {}
  };

  React.useEffect(() => {
    AsyncStorage.getItem('curricul_language').then(val => {
      if (val && ['EN', 'FR', 'ES', 'AR'].includes(val)) {
        setLanguageState(val as Lang);
      }
    }).catch(() => {});
  }, []);

  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (key: string) => translations[language][key] ?? translations['EN'][key] ?? key,
    isRTL: language === 'AR',
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
