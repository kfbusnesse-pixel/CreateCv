
import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { Check } from 'lucide-react';

const templates = [
  {
    id: 'classic',
    preview: (
      <div className="w-full h-full bg-white p-2 text-[4px] leading-tight">
        <div className="font-bold text-[6px] text-gray-800 mb-0.5">John Doe</div>
        <div className="text-[5px] text-blue-600 mb-1">Software Engineer</div>
        <div className="font-bold text-[5px] uppercase tracking-wide text-blue-700 border-b border-blue-200 pb-0.5 mb-0.5">EXPERIENCE</div>
        <div className="text-gray-600 mb-0.5">Senior Developer — Acme Corp</div>
        <div className="text-gray-500">Led team of 5 engineers...</div>
        <div className="font-bold text-[5px] uppercase tracking-wide text-blue-700 border-b border-blue-200 pb-0.5 mb-0.5 mt-1">SKILLS</div>
        <div className="text-gray-600">React · Node.js · Python</div>
      </div>
    ),
  },
  {
    id: 'modern',
    preview: (
      <div className="w-full h-full bg-white text-[4px] leading-tight flex">
        <div className="w-1/3 bg-slate-800 text-white p-1.5">
          <div className="w-6 h-6 rounded-full bg-slate-600 mb-1 mx-auto" />
          <div className="font-bold text-[5px] text-center text-white mb-1">John Doe</div>
          <div className="text-[4.5px] text-slate-300 font-semibold uppercase mb-0.5">SKILLS</div>
          <div className="text-slate-300">React</div>
          <div className="text-slate-300">Node.js</div>
          <div className="text-slate-300">Python</div>
        </div>
        <div className="flex-1 p-1.5">
          <div className="text-[5.5px] font-bold text-slate-800 mb-0.5">Software Engineer</div>
          <div className="text-[4.5px] font-bold text-slate-500 uppercase tracking-wide mb-0.5">EXPERIENCE</div>
          <div className="text-[4px] text-slate-600">Senior Developer — Acme Corp</div>
          <div className="text-[4px] text-slate-500">Led team of 5 engineers...</div>
          <div className="text-[4.5px] font-bold text-slate-500 uppercase tracking-wide mt-1 mb-0.5">EDUCATION</div>
          <div className="text-[4px] text-slate-600">BSc Computer Science</div>
        </div>
      </div>
    ),
  },
  {
    id: 'minimal',
    preview: (
      <div className="w-full h-full bg-white p-2 text-[4px] leading-tight">
        <div className="font-bold text-[7px] text-gray-900 mb-0.5">John Doe</div>
        <div className="text-[5px] text-gray-500 mb-1.5">Software Engineer · john@doe.com</div>
        <div className="w-full h-px bg-gray-200 mb-1.5" />
        <div className="font-semibold text-[5px] text-gray-700 mb-0.5">Experience</div>
        <div className="text-[4px] text-gray-600 mb-0.5">Senior Developer — Acme Corp (2021–2024)</div>
        <div className="text-[4px] text-gray-500 mb-1">Led team of 5 engineers, improved performance by 40%.</div>
        <div className="font-semibold text-[5px] text-gray-700 mb-0.5">Skills</div>
        <div className="text-[4px] text-gray-600">React, Node.js, Python, PostgreSQL</div>
      </div>
    ),
  },
];

const TemplateSelector = ({ selected, onChange }) => {
  const { t } = useLanguage();

  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <p className="text-sm font-semibold mb-4 text-foreground">{t('templateLabel')}</p>
      <div className="grid grid-cols-3 gap-4">
        {templates.map((tmpl) => {
          const isSelected = selected === tmpl.id;
          const nameKey = `template${tmpl.id.charAt(0).toUpperCase() + tmpl.id.slice(1)}`;
          const descKey = `${nameKey}Desc`;

          return (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => onChange(tmpl.id)}
              className={`relative group rounded-xl border-2 overflow-hidden transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? 'border-primary shadow-md shadow-primary/20'
                  : 'border-border hover:border-primary/50'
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

              <div className={`px-3 py-2 text-left border-t ${isSelected ? 'border-primary/20 bg-primary/5' : 'border-border bg-background'}`}>
                <div className={`text-xs font-semibold ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                  {t(nameKey)}
                </div>
                <div className="text-[11px] text-muted-foreground">{t(descKey)}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TemplateSelector;
