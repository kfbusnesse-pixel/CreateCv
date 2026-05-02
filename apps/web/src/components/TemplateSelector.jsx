
import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Check } from 'lucide-react';

const templates = [
  {
    id: 'simple',
    color: '#2563eb',
    preview: (
      <div className="w-full h-full bg-white p-2 text-[4px] leading-tight">
        <div className="font-bold text-[6px] text-gray-800 mb-0.5">Jean Dupont</div>
        <div className="text-[4.5px] text-blue-600 mb-0.5">Ingénieur Logiciel</div>
        <div className="text-[3.5px] text-gray-400 mb-1">Genève · jean@email.com</div>
        <div className="w-full h-px bg-blue-200 mb-1" />
        <div className="font-bold text-[4.5px] uppercase text-blue-700 mb-0.5">Expérience</div>
        <div className="text-[3.5px] text-gray-600">Développeur Senior — Acme Corp</div>
        <div className="text-[3.5px] text-gray-400">Gestion d'équipe de 5 ingénieurs</div>
        <div className="font-bold text-[4.5px] uppercase text-blue-700 mt-1 mb-0.5">Compétences</div>
        <div className="text-[3.5px] text-gray-600">React · Node.js · Python</div>
      </div>
    ),
  },
  {
    id: 'professional',
    color: '#0f172a',
    preview: (
      <div className="w-full h-full bg-white p-2 text-[4px] leading-tight">
        <div className="bg-slate-800 -m-2 mb-1.5 p-2">
          <div className="font-bold text-[6px] text-white">Jean Dupont</div>
          <div className="text-[4.5px] text-slate-300">Ingénieur Logiciel Senior</div>
          <div className="text-[3.5px] text-slate-400 mt-0.5">Genève · +41 00 000 00 00</div>
        </div>
        <div className="font-semibold text-[4.5px] text-slate-700 mb-0.5 border-b border-slate-200 pb-0.5">Expérience</div>
        <div className="text-[3.5px] text-slate-600 mb-0.5">Développeur Senior — Acme Corp (2021–2024)</div>
        <div className="text-[3.5px] text-slate-500">Conduit une équipe de 5 ingénieurs</div>
        <div className="font-semibold text-[4.5px] text-slate-700 mt-1 mb-0.5 border-b border-slate-200 pb-0.5">Compétences</div>
        <div className="text-[3.5px] text-slate-600">React · Node.js · PostgreSQL</div>
      </div>
    ),
  },
  {
    id: 'premium',
    color: '#7c3aed',
    preview: (
      <div className="w-full h-full bg-white text-[4px] leading-tight flex">
        <div className="w-1/3 bg-violet-800 text-white p-1.5">
          <div className="w-6 h-6 rounded-full bg-violet-600 mb-1 mx-auto border border-violet-400" />
          <div className="font-bold text-[4.5px] text-center mb-1">Jean D.</div>
          <div className="text-[3.5px] text-violet-200 font-semibold uppercase mb-0.5">Compétences</div>
          <div className="text-[3.5px] text-violet-100">React</div>
          <div className="text-[3.5px] text-violet-100">Node.js</div>
          <div className="text-[3.5px] text-violet-100">Python</div>
        </div>
        <div className="flex-1 p-1.5">
          <div className="text-[5px] font-bold text-violet-800 mb-0.5">Ingénieur</div>
          <div className="text-[3.5px] text-gray-400 mb-1">Genève · Suisse</div>
          <div className="text-[4px] font-bold text-gray-600 uppercase mb-0.5">Expérience</div>
          <div className="text-[3.5px] text-gray-600">Senior Dev — Acme</div>
          <div className="text-[3px] text-gray-400">Led team of 5 engineers</div>
          <div className="text-[4px] font-bold text-gray-600 uppercase mt-1 mb-0.5">Formation</div>
          <div className="text-[3.5px] text-gray-600">Master Informatique</div>
        </div>
      </div>
    ),
  },
  {
    id: 'premium-cover',
    color: '#059669',
    preview: (
      <div className="w-full h-full bg-white p-2 text-[4px] leading-tight">
        <div className="flex items-start justify-between mb-1">
          <div>
            <div className="font-bold text-[6px] text-gray-900">Jean Dupont</div>
            <div className="text-[4.5px] text-emerald-600">Ingénieur Logiciel</div>
          </div>
          <div className="w-5 h-5 rounded-full bg-gray-200" />
        </div>
        <div className="w-full h-px bg-emerald-200 mb-1" />
        <div className="font-bold text-[4.5px] text-emerald-700 mb-0.5">Expérience</div>
        <div className="text-[3.5px] text-gray-600 mb-1">Développeur Senior — Acme Corp</div>
        <div className="w-full h-px bg-gray-100 mb-1" />
        <div className="font-bold text-[4px] text-emerald-700 mb-0.5">✉ Lettre de motivation</div>
        <div className="text-[3px] text-gray-400 leading-tight">Madame, Monsieur, Je vous adresse ma candidature pour le poste...</div>
      </div>
    ),
  },
];

const TemplateSelector = ({ selected, onChange }) => {
  const { t } = useLanguage();

  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-foreground">{t('templateLabel')}</p>
        <span className="text-xs text-muted-foreground">
          {t('paymentOneTime')} · {t('paymentSecure')}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {templates.map((tmpl) => {
          const isSelected = selected === tmpl.id;
          const nameKey = `template${tmpl.id.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('')}`;
          const descKey = `${nameKey}Desc`;
          const priceKey = `${nameKey}Price`;

          return (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => onChange(tmpl.id)}
              className={`relative group rounded-xl border-2 overflow-hidden transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? 'border-primary shadow-md shadow-primary/20'
                  : 'border-border hover:border-primary/40'
              }`}
            >
              <div className="aspect-[3/4] overflow-hidden bg-gray-50">
                {tmpl.preview}
              </div>

              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow"
                >
                  <Check className="h-3 w-3 text-white" />
                </motion.div>
              )}

              <div
                className={`px-2.5 py-2 text-left border-t ${
                  isSelected ? 'border-primary/20 bg-primary/5' : 'border-border bg-background'
                }`}
              >
                <div className={`text-[11px] font-semibold leading-tight ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                  {t(nameKey)}
                </div>
                <div className="text-[10px] text-muted-foreground leading-tight mt-0.5">{t(descKey)}</div>
                <div
                  className="text-[11px] font-bold mt-1"
                  style={{ color: isSelected ? tmpl.color : '#6b7280' }}
                >
                  {t(priceKey)}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TemplateSelector;
