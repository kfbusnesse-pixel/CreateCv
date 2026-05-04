
import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext.jsx';
import { FileText, Upload, CheckCircle2, AlertCircle, RefreshCw, X, RotateCcw, Clock } from 'lucide-react';
import { toast } from 'sonner';
import apiServerClient from '@/lib/apiServerClient.js';

const ACCEPTED = '.pdf,.txt,.jpg,.jpeg,.png,.webp';

const CVImport = ({ onDataExtracted, onSkip }) => {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | extracting | success | error
  const [errorMsg, setErrorMsg] = useState('');
  const [fileName, setFileName] = useState('');
  const [savedData, setSavedData] = useState(null);
  const fileRef = useRef(null);

  // Check localStorage for previously saved form data
  useEffect(() => {
    try {
      const raw = localStorage.getItem('curriculai_lastFormData');
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.name && parsed?.savedAt) {
        setSavedData(parsed);
      }
    } catch {}
  }, []);

  const handleRestore = () => {
    if (!savedData) return;
    const { savedAt, ...formFields } = savedData;
    onDataExtracted(formFields);
    toast.success(t('importRestoreSuccess'));
  };

  const processFile = async (file) => {
    if (!file) return;

    const allowed = ['application/pdf', 'text/plain', 'image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      toast.error('Format non supporté. Utilisez PDF, image ou TXT.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Fichier trop grand — max 10 Mo');
      return;
    }

    setFileName(file.name);
    setStatus('extracting');

    try {
      const formData = new FormData();
      formData.append('cvFile', file);

      const response = await apiServerClient.fetch('/extract-cv', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let msg = 'Extraction failed';
        try { const d = await response.json(); msg = d.error || msg; } catch {}
        throw new Error(msg);
      }

      const result = await response.json();
      if (result.success && result.data) {
        setStatus('success');
        onDataExtracted(result.data);
      } else {
        throw new Error('No data returned');
      }
    } catch (err) {
      console.error('CV import error:', err);
      setErrorMsg(err?.message || '');
      setStatus('error');
    }
  };

  const handleFileInput = (e) => processFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processFile(e.dataTransfer.files[0]);
  };

  const handleReset = () => {
    setStatus('idle');
    setFileName('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const savedDate = savedData?.savedAt
    ? new Date(savedData.savedAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })
    : '';

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-base font-semibold text-foreground">{t('importCV')}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{t('importCVDesc')}</p>
        </div>
        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 mt-0.5"
          >
            <X className="h-3 w-3" />
            {t('importFillManually')}
          </button>
        )}
      </div>

      {/* ── Restore last CV banner ── */}
      {savedData && status === 'idle' && (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-violet-200 bg-violet-50">
          <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
            <RotateCcw className="h-4 w-4 text-violet-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-violet-900">{t('importRestoreTitle')}</p>
            <p className="text-xs text-violet-600 flex items-center gap-1 mt-0.5">
              <Clock className="h-3 w-3" />
              {savedData.name} · {t('importRestoreDesc')} {savedDate}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRestore}
            className="flex-shrink-0 text-xs font-semibold bg-violet-600 hover:bg-violet-700 text-white px-3 py-1.5 rounded-lg transition-colors"
          >
            {t('importRestoreBtn')}
          </button>
        </div>
      )}

      {/* Idle state — drop zone */}
      {status === 'idle' && (
        <div
          onClick={() => fileRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          className={`relative flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-primary bg-primary/8 scale-[1.01]'
              : 'border-border hover:border-primary/60 hover:bg-muted/40'
          }`}
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
            isDragging ? 'bg-primary/15' : 'bg-muted'
          }`}>
            {isDragging
              ? <Upload className="h-6 w-6 text-primary" />
              : <FileText className="h-6 w-6 text-muted-foreground" />
            }
          </div>

          <div className="text-center">
            <p className="text-sm font-medium text-foreground">{t('importDropzone')}</p>
            <p className="text-xs text-muted-foreground mt-1">{t('importFormats')}</p>
          </div>

          <div className="flex gap-1.5 flex-wrap justify-center">
            {['PDF', 'JPG', 'PNG', 'TXT'].map((fmt) => (
              <span key={fmt} className="text-[10px] font-semibold px-2 py-0.5 bg-muted rounded-full text-muted-foreground">
                {fmt}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Extracting state */}
      {status === 'extracting' && (
        <div className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border border-primary/20 bg-primary/5">
          <div className="relative w-12 h-12">
            <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
            <FileText className="absolute inset-0 m-auto h-5 w-5 text-primary" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">{t('importExtracting')}</p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[220px]">{fileName}</p>
          </div>
        </div>
      )}

      {/* Success state */}
      {status === 'success' && (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-emerald-200 bg-emerald-50">
          <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-emerald-800">{t('importSuccess')}</p>
            <p className="text-xs text-emerald-600 truncate mt-0.5">{fileName}</p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="flex-shrink-0 flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-800 transition-colors"
          >
            <RefreshCw className="h-3 w-3" />
            {t('importReset')}
          </button>
        </div>
      )}

      {/* Error state */}
      {status === 'error' && (
        <div className="flex flex-col gap-3 p-4 rounded-xl border border-destructive/20 bg-destructive/5">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-destructive">{errorMsg || t('importError')}</p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="flex-shrink-0 flex items-center gap-1 text-xs text-destructive hover:text-destructive/80 transition-colors"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
          {/* Show restore option as alternative when import fails */}
          {savedData && (
            <button
              type="button"
              onClick={handleRestore}
              className="flex items-center gap-2 text-xs font-medium text-violet-700 hover:text-violet-900 bg-violet-50 hover:bg-violet-100 border border-violet-200 px-3 py-2 rounded-lg transition-colors w-full justify-center"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('importRestoreTitle')} ({savedData.name})
            </button>
          )}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept={ACCEPTED}
        onChange={handleFileInput}
        className="hidden"
      />
    </div>
  );
};

export default CVImport;
