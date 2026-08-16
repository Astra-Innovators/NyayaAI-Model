import { useEffect, useState } from 'react';
import { Bell, Check, Globe2, Moon, RotateCcw, Shield, Sun, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useT } from '@/i18n';
import { settingsCopy } from '@/components/settingsCopy';

const SETTINGS_KEY = 'nyayaai-settings';
type AppSettingsState = { notifications: boolean; autoSave: boolean; appearance: 'light' | 'system' };
const defaults: AppSettingsState = { notifications: true, autoSave: true, appearance: 'light' };

export default function AppSettings({ open, onClose, onOpenLanguage }: { open: boolean; onClose: () => void; onOpenLanguage: () => void }) {
  const { language, setLanguage } = useLanguage();
  const t = useT(language);
  const copy = settingsCopy[language?.code || 'en'] || settingsCopy.en;
  const [settings, setSettings] = useState<AppSettingsState>(defaults);

  useEffect(() => {
    if (!open) return;
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
      setSettings({ ...defaults, ...(saved || {}) });
    } catch { setSettings(defaults); }
  }, [open]);

  if (!open) return null;
  const update = (patch: Partial<AppSettingsState>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  };
  const reset = () => {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem('nyayaai-language');
    setSettings(defaults);
    setLanguage('en');
  };

  return <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm">
    <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
      <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
      <h2 className="text-2xl font-bold text-slate-800">{t('settings')}</h2>
      <p className="mt-1 text-sm text-slate-500">{copy.description}</p>

      <div className="mt-6 space-y-3">
        <button onClick={onOpenLanguage} className="flex w-full items-center justify-between rounded-2xl border border-slate-200 p-4 text-left hover:bg-slate-50">
          <span className="flex items-center gap-3"><Globe2 className="h-5 w-5 text-blue-600" /><span><span className="block font-semibold text-slate-800">{t('language')}</span><span className="text-xs text-slate-500">{language?.nativeName}</span></span></span>
          <span className="text-sm font-semibold text-blue-600">{copy.change}</span>
        </button>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 p-4">
          <span className="flex items-center gap-3"><Bell className="h-5 w-5 text-slate-600" /><span><span className="block font-semibold text-slate-800">{copy.notifications}</span><span className="text-xs text-slate-500">{copy.notificationsDesc}</span></span></span>
          <input type="checkbox" checked={settings.notifications} onChange={e => update({ notifications: e.target.checked })} className="h-5 w-5" />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 p-4">
          <span className="flex items-center gap-3"><Shield className="h-5 w-5 text-slate-600" /><span><span className="block font-semibold text-slate-800">{copy.autoSave}</span><span className="text-xs text-slate-500">{copy.autoSaveDesc}</span></span></span>
          <input type="checkbox" checked={settings.autoSave} onChange={e => update({ autoSave: e.target.checked })} className="h-5 w-5" />
        </label>

        <div className="rounded-2xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center gap-3"><Sun className="h-5 w-5 text-slate-600" /><span className="font-semibold text-slate-800">{copy.appearance}</span></div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => update({ appearance: 'light' })} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium ${settings.appearance === 'light' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'}`}><Sun className="h-4 w-4" /> {copy.light}</button>
            <button onClick={() => update({ appearance: 'system' })} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium ${settings.appearance === 'system' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'}`}><Moon className="h-4 w-4" /> {copy.system}</button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-between gap-3">
        <button onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"><RotateCcw className="h-4 w-4" /> {copy.reset}</button>
        <button onClick={onClose} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"><Check className="h-4 w-4" /> {copy.done}</button>
      </div>
    </div>
  </div>;
}
