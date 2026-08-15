import { Languages, ShieldCheck, X } from 'lucide-react';
import { LANGUAGES, useLanguage } from '@/context/LanguageContext';
import { useT } from '@/i18n';

export default function LanguageSelector({ open, onClose, firstLaunch = false }: { open: boolean; onClose: () => void; firstLaunch?: boolean }) {
  const { language, setLanguage } = useLanguage();
  const t = useT(language);
  if (!open) return null;
  const choose = (code: string) => { setLanguage(code); if (!firstLaunch) onClose(); };
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 px-4 py-8 backdrop-blur-sm">
    <div className="relative w-full max-w-2xl rounded-3xl border border-blue-100 bg-white p-6 shadow-2xl sm:p-8">
      {!firstLaunch && <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label={t('cancel')}><X className="h-5 w-5" /></button>}
      <div className="text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Languages className="h-7 w-7" /></div><h2 className="mt-4 text-2xl font-bold text-slate-800 sm:text-3xl">{t('chooseLanguage')}</h2><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">{t('languageSubtitle')}</p></div>
      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">{LANGUAGES.map((item) => { const selected = language?.code === item.code; return <button key={item.code} onClick={() => choose(item.code)} className={`rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${selected ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50'}`}><div className="font-semibold text-slate-800">{item.nativeName}</div><div className="mt-1 text-xs text-slate-500">{item.englishName}</div></button>; })}</div>
      <div className="mt-6 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />{t('languageSubtitle')}</div>
      {language && <button onClick={onClose} className="mt-5 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700">{t('continueWith')} {language.nativeName}</button>}
    </div>
  </div>;
}
