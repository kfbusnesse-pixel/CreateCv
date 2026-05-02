
import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
  EN: {
    // Header
    signIn: 'Sign In',
    home: 'Home',
    generator: 'CV Generator',
    
    // Hero
    heroTitle: 'Create Professional CVs in Minutes with AI',
    heroSubtitle: 'Generate tailored, professional resumes in multiple languages with the power of artificial intelligence',
    heroButton: 'Generate Your CV',
    
    // Features
    featuresTitle: 'Why Choose CV Generator AI',
    feature1Title: 'AI-Powered Generation',
    feature1Desc: 'Advanced AI analyzes your information and creates professionally formatted CVs that stand out',
    feature2Title: 'Multi-Language Support',
    feature2Desc: 'Generate CVs in English, French, Spanish, or Arabic with native-level quality',
    feature3Title: 'Instant PDF Export',
    feature3Desc: 'Download your CV as a professionally formatted PDF ready to send to employers',
    feature4Title: 'Professional Formatting',
    feature4Desc: 'Clean, modern layouts that highlight your skills and experience effectively',
    
    // CTA Section
    ctaTitle: 'Ready to create your professional CV?',
    ctaSubtitle: 'Join thousands of professionals who have created their perfect CV with AI',
    
    // Form
    formTitle: 'Enter Your Information',
    fullName: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    jobTitle: 'Job Title',
    jobTitlePlaceholder: 'e.g., Senior Software Engineer',
    experience: 'Professional Experience',
    experiencePlaceholder: 'Describe your work experience, achievements, and responsibilities',
    skills: 'Skills',
    skillsPlaceholder: 'JavaScript, React, Node.js, PostgreSQL (comma-separated)',
    education: 'Education',
    educationPlaceholder: 'Your degrees, certifications, and educational background',
    languages: 'Languages',
    languagesPlaceholder: 'English (Native), French (Fluent), Spanish (Intermediate)',
    generateButton: 'Generate CV',
    generating: 'Generating...',
    
    // CV Preview
    previewTitle: 'Your Professional CV',
    downloadButton: 'Download as PDF',
    downloading: 'Preparing PDF...',
    noCV: 'Your generated CV will appear here',
    
    // Messages
    generatingCV: 'Generating your professional CV...',
    cvGenerated: 'CV generated successfully',
    errorGenerating: 'Failed to generate CV. Please try again.',
    fillRequired: 'Please fill in all required fields',
    nameTooShort: 'Name is too short',
    jobTitleTooShort: 'Job title is too short',
    
    // Footer
    about: 'About',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    copyright: '© 2026 CV Generator AI. All rights reserved.',
    quickLinks: 'Quick Links',
    connectTitle: 'Connect',

    // Sign In page
    signInTitle: 'Sign In',
    signInSubtitle: 'Authentication is coming soon. Stay tuned!',
    signInBack: 'Back to Home',

    // About page
    aboutTitle: 'About CV Generator AI',
    aboutBody: 'CV Generator AI is a free tool that helps you create professional, tailored resumes in minutes using the power of artificial intelligence. Simply fill in your information, choose your language, and let our AI craft a polished CV ready for employers.',

    // Privacy page
    privacyTitle: 'Privacy Policy',
    privacyBody: 'We take your privacy seriously. The information you enter to generate your CV is used solely to create your resume and is not stored on our servers. We do not share your personal data with third parties.',

    // Terms page
    termsTitle: 'Terms of Service',
    termsBody: 'By using CV Generator AI you agree to use the service for lawful purposes only. The generated CVs are provided as-is. We are not responsible for any hiring decisions made based on the generated content.',
  },
  FR: {
    // Header
    signIn: 'Se connecter',
    home: 'Accueil',
    generator: 'Générateur de CV',
    
    // Hero
    heroTitle: 'Créez des CV professionnels en quelques minutes avec l\'IA',
    heroSubtitle: 'Générez des CV professionnels personnalisés en plusieurs langues grâce à l\'intelligence artificielle',
    heroButton: 'Générer votre CV',
    
    // Features
    featuresTitle: 'Pourquoi choisir CV Generator AI',
    feature1Title: 'Génération par IA',
    feature1Desc: 'L\'IA avancée analyse vos informations et crée des CV formatés professionnellement qui se démarquent',
    feature2Title: 'Support multilingue',
    feature2Desc: 'Générez des CV en anglais, français, espagnol ou arabe avec une qualité native',
    feature3Title: 'Export PDF instantané',
    feature3Desc: 'Téléchargez votre CV au format PDF professionnel prêt à envoyer aux employeurs',
    feature4Title: 'Formatage professionnel',
    feature4Desc: 'Des mises en page modernes et épurées qui mettent en valeur vos compétences et votre expérience',
    
    // CTA Section
    ctaTitle: 'Prêt à créer votre CV professionnel ?',
    ctaSubtitle: 'Rejoignez des milliers de professionnels qui ont créé leur CV parfait grâce à l\'IA',
    
    // Form
    formTitle: 'Entrez vos informations',
    fullName: 'Nom complet',
    fullNamePlaceholder: 'Entrez votre nom complet',
    jobTitle: 'Titre du poste',
    jobTitlePlaceholder: 'ex: Ingénieur logiciel senior',
    experience: 'Expérience professionnelle',
    experiencePlaceholder: 'Décrivez votre expérience, vos réalisations et vos responsabilités',
    skills: 'Compétences',
    skillsPlaceholder: 'JavaScript, React, Node.js, PostgreSQL (séparées par des virgules)',
    education: 'Formation',
    educationPlaceholder: 'Vos diplômes, certifications et parcours éducatif',
    languages: 'Langues',
    languagesPlaceholder: 'Français (Natif), Anglais (Courant), Espagnol (Intermédiaire)',
    generateButton: 'Générer le CV',
    generating: 'Génération...',
    
    // CV Preview
    previewTitle: 'Votre CV professionnel',
    downloadButton: 'Télécharger en PDF',
    downloading: 'Préparation du PDF...',
    noCV: 'Votre CV généré apparaîtra ici',
    
    // Messages
    generatingCV: 'Génération de votre CV professionnel...',
    cvGenerated: 'CV généré avec succès',
    errorGenerating: 'Échec de la génération du CV. Veuillez réessayer.',
    fillRequired: 'Veuillez remplir tous les champs obligatoires',
    nameTooShort: 'Le nom est trop court',
    jobTitleTooShort: 'Le titre du poste est trop court',
    
    // Footer
    about: 'À propos',
    privacy: 'Politique de confidentialité',
    terms: 'Conditions d\'utilisation',
    copyright: '© 2026 CV Generator AI. Tous droits réservés.',
    quickLinks: 'Liens rapides',
    connectTitle: 'Nous suivre',

    // Sign In page
    signInTitle: 'Se connecter',
    signInSubtitle: 'L\'authentification arrive bientôt. Restez connecté !',
    signInBack: 'Retour à l\'accueil',

    // About page
    aboutTitle: 'À propos de CV Generator AI',
    aboutBody: 'CV Generator AI est un outil gratuit qui vous aide à créer des CV professionnels et personnalisés en quelques minutes grâce à l\'intelligence artificielle. Remplissez simplement vos informations, choisissez votre langue, et laissez notre IA rédiger un CV soigné prêt pour les employeurs.',

    // Privacy page
    privacyTitle: 'Politique de confidentialité',
    privacyBody: 'Nous prenons votre confidentialité au sérieux. Les informations que vous saisissez pour générer votre CV sont utilisées uniquement pour créer votre CV et ne sont pas stockées sur nos serveurs. Nous ne partageons pas vos données personnelles avec des tiers.',

    // Terms page
    termsTitle: 'Conditions d\'utilisation',
    termsBody: 'En utilisant CV Generator AI, vous acceptez d\'utiliser le service à des fins légales uniquement. Les CV générés sont fournis tels quels. Nous ne sommes pas responsables des décisions d\'embauche prises sur la base du contenu généré.',
  },
  ES: {
    // Header
    signIn: 'Iniciar sesión',
    home: 'Inicio',
    generator: 'Generador de CV',
    
    // Hero
    heroTitle: 'Crea CVs profesionales en minutos con IA',
    heroSubtitle: 'Genera currículums profesionales personalizados en varios idiomas con el poder de la inteligencia artificial',
    heroButton: 'Generar tu CV',
    
    // Features
    featuresTitle: 'Por qué elegir CV Generator AI',
    feature1Title: 'Generación con IA',
    feature1Desc: 'La IA avanzada analiza tu información y crea CVs formateados profesionalmente que destacan',
    feature2Title: 'Soporte multiidioma',
    feature2Desc: 'Genera CVs en inglés, francés, español o árabe con calidad nativa',
    feature3Title: 'Exportación PDF instantánea',
    feature3Desc: 'Descarga tu CV como PDF profesional listo para enviar a empleadores',
    feature4Title: 'Formato profesional',
    feature4Desc: 'Diseños limpios y modernos que destacan tus habilidades y experiencia de manera efectiva',
    
    // CTA Section
    ctaTitle: '¿Listo para crear tu CV profesional?',
    ctaSubtitle: 'Únete a miles de profesionales que han creado su CV perfecto con IA',
    
    // Form
    formTitle: 'Ingresa tu información',
    fullName: 'Nombre completo',
    fullNamePlaceholder: 'Ingresa tu nombre completo',
    jobTitle: 'Título del puesto',
    jobTitlePlaceholder: 'ej: Ingeniero de software senior',
    experience: 'Experiencia profesional',
    experiencePlaceholder: 'Describe tu experiencia laboral, logros y responsabilidades',
    skills: 'Habilidades',
    skillsPlaceholder: 'JavaScript, React, Node.js, PostgreSQL (separadas por comas)',
    education: 'Educación',
    educationPlaceholder: 'Tus títulos, certificaciones y formación académica',
    languages: 'Idiomas',
    languagesPlaceholder: 'Español (Nativo), Inglés (Fluido), Francés (Intermedio)',
    generateButton: 'Generar CV',
    generating: 'Generando...',
    
    // CV Preview
    previewTitle: 'Tu CV profesional',
    downloadButton: 'Descargar como PDF',
    downloading: 'Preparando PDF...',
    noCV: 'Tu CV generado aparecerá aquí',
    
    // Messages
    generatingCV: 'Generando tu CV profesional...',
    cvGenerated: 'CV generado exitosamente',
    errorGenerating: 'Error al generar el CV. Por favor, inténtalo de nuevo.',
    fillRequired: 'Por favor, completa todos los campos obligatorios',
    nameTooShort: 'El nombre es demasiado corto',
    jobTitleTooShort: 'El título del puesto es demasiado corto',
    
    // Footer
    about: 'Acerca de',
    privacy: 'Política de privacidad',
    terms: 'Términos de servicio',
    copyright: '© 2026 CV Generator AI. Todos los derechos reservados.',
    quickLinks: 'Enlaces rápidos',
    connectTitle: 'Conectar',

    // Sign In page
    signInTitle: 'Iniciar sesión',
    signInSubtitle: 'La autenticación llegará pronto. ¡Mantente atento!',
    signInBack: 'Volver al inicio',

    // About page
    aboutTitle: 'Acerca de CV Generator AI',
    aboutBody: 'CV Generator AI es una herramienta gratuita que te ayuda a crear currículums profesionales y personalizados en minutos usando el poder de la inteligencia artificial. Simplemente completa tu información, elige tu idioma y deja que nuestra IA cree un CV pulido listo para los empleadores.',

    // Privacy page
    privacyTitle: 'Política de privacidad',
    privacyBody: 'Nos tomamos tu privacidad en serio. La información que ingresas para generar tu CV se usa únicamente para crear tu currículum y no se almacena en nuestros servidores. No compartimos tus datos personales con terceros.',

    // Terms page
    termsTitle: 'Términos de servicio',
    termsBody: 'Al usar CV Generator AI, aceptas utilizar el servicio solo para fines legales. Los CVs generados se proporcionan tal como están. No somos responsables de las decisiones de contratación tomadas en base al contenido generado.',
  },
  AR: {
    // Header
    signIn: 'تسجيل الدخول',
    home: 'الرئيسية',
    generator: 'منشئ السيرة الذاتية',
    
    // Hero
    heroTitle: 'أنشئ سيرة ذاتية احترافية في دقائق باستخدام الذكاء الاصطناعي',
    heroSubtitle: 'قم بإنشاء سير ذاتية احترافية مخصصة بلغات متعددة بقوة الذكاء الاصطناعي',
    heroButton: 'إنشاء سيرتك الذاتية',
    
    // Features
    featuresTitle: 'لماذا تختار CV Generator AI',
    feature1Title: 'توليد بالذكاء الاصطناعي',
    feature1Desc: 'يحلل الذكاء الاصطناعي المتقدم معلوماتك وينشئ سيرًا ذاتية منسقة بشكل احترافي تبرز',
    feature2Title: 'دعم متعدد اللغات',
    feature2Desc: 'قم بإنشاء سير ذاتية بالإنجليزية أو الفرنسية أو الإسبانية أو العربية بجودة أصلية',
    feature3Title: 'تصدير فوري بصيغة PDF',
    feature3Desc: 'قم بتنزيل سيرتك الذاتية بصيغة PDF احترافية جاهزة للإرسال إلى أصحاب العمل',
    feature4Title: 'تنسيق احترافي',
    feature4Desc: 'تصميمات نظيفة وحديثة تبرز مهاراتك وخبرتك بشكل فعال',
    
    // CTA Section
    ctaTitle: 'هل أنت مستعد لإنشاء سيرتك الذاتية الاحترافية؟',
    ctaSubtitle: 'انضم إلى آلاف المحترفين الذين أنشأوا سيرتهم الذاتية المثالية بمساعدة الذكاء الاصطناعي',
    
    // Form
    formTitle: 'أدخل معلوماتك',
    fullName: 'الاسم الكامل',
    fullNamePlaceholder: 'أدخل اسمك الكامل',
    jobTitle: 'المسمى الوظيفي',
    jobTitlePlaceholder: 'مثال: مهندس برمجيات أول',
    experience: 'الخبرة المهنية',
    experiencePlaceholder: 'صف خبرتك العملية وإنجازاتك ومسؤولياتك',
    skills: 'المهارات',
    skillsPlaceholder: 'JavaScript, React, Node.js, PostgreSQL (مفصولة بفواصل)',
    education: 'التعليم',
    educationPlaceholder: 'شهاداتك وخلفيتك التعليمية',
    languages: 'اللغات',
    languagesPlaceholder: 'العربية (أصلي)، الإنجليزية (طلاقة)، الفرنسية (متوسط)',
    generateButton: 'إنشاء السيرة الذاتية',
    generating: 'جاري الإنشاء...',
    
    // CV Preview
    previewTitle: 'سيرتك الذاتية الاحترافية',
    downloadButton: 'تنزيل بصيغة PDF',
    downloading: 'جاري تحضير PDF...',
    noCV: 'ستظهر سيرتك الذاتية المُنشأة هنا',
    
    // Messages
    generatingCV: 'جاري إنشاء سيرتك الذاتية الاحترافية...',
    cvGenerated: 'تم إنشاء السيرة الذاتية بنجاح',
    errorGenerating: 'فشل إنشاء السيرة الذاتية. يرجى المحاولة مرة أخرى.',
    fillRequired: 'يرجى ملء جميع الحقول المطلوبة',
    nameTooShort: 'الاسم قصير جداً',
    jobTitleTooShort: 'المسمى الوظيفي قصير جداً',
    
    // Footer
    about: 'حول',
    privacy: 'سياسة الخصوصية',
    terms: 'شروط الخدمة',
    copyright: '© 2026 CV Generator AI. جميع الحقوق محفوظة.',
    quickLinks: 'روابط سريعة',
    connectTitle: 'تواصل معنا',

    // Sign In page
    signInTitle: 'تسجيل الدخول',
    signInSubtitle: 'المصادقة قادمة قريباً. ترقبوا!',
    signInBack: 'العودة إلى الرئيسية',

    // About page
    aboutTitle: 'حول CV Generator AI',
    aboutBody: 'CV Generator AI هو أداة مجانية تساعدك على إنشاء سير ذاتية احترافية ومخصصة في دقائق باستخدام قوة الذكاء الاصطناعي. ما عليك سوى ملء معلوماتك، اختيار لغتك، ودع ذكاءنا الاصطناعي يصنع سيرة ذاتية مصقولة جاهزة لأصحاب العمل.',

    // Privacy page
    privacyTitle: 'سياسة الخصوصية',
    privacyBody: 'نحن نأخذ خصوصيتك على محمل الجد. المعلومات التي تدخلها لإنشاء سيرتك الذاتية تُستخدم فقط لإنشاء سيرتك الذاتية ولا تُخزن على خوادمنا. نحن لا نشارك بياناتك الشخصية مع أطراف ثالثة.',

    // Terms page
    termsTitle: 'شروط الخدمة',
    termsBody: 'باستخدام CV Generator AI، فإنك توافق على استخدام الخدمة لأغراض مشروعة فقط. يتم توفير السير الذاتية المُنشأة كما هي. لسنا مسؤولين عن أي قرارات توظيف اتُخذت بناءً على المحتوى المُنشأ.',
  },
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('cv-generator-language');
    if (saved && ['EN', 'FR', 'ES', 'AR'].includes(saved)) {
      return saved;
    }
    const browserLang = navigator.language.split('-')[0].toUpperCase();
    return ['EN', 'FR', 'ES', 'AR'].includes(browserLang) ? browserLang : 'EN';
  });

  useEffect(() => {
    localStorage.setItem('cv-generator-language', language);
    
    if (language === 'AR') {
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.setAttribute('lang', 'ar');
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
      document.documentElement.setAttribute('lang', language.toLowerCase());
    }
  }, [language]);

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
