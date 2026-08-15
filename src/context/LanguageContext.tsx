import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type Language = { code: string; nativeName: string; englishName: string };
export const LANGUAGES: Language[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' }, { code: 'hi', nativeName: 'हिंदी', englishName: 'Hindi' }, { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi' }, { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' }, { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu' }, { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada' }, { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati' }, { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali' }, { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam' }, { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi' }, { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia' },
];
const STORAGE_KEY = 'nyayaai-language';
type LanguageContextValue = { language: Language | null; setLanguage: (code: string) => void; changeLanguage: (code: string) => void; resetLanguage: () => void; needsSelection: boolean };
const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [code, setCode] = useState<string | null>(() => {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
  });
  const language = useMemo(() => LANGUAGES.find((item) => item.code === code) ?? null, [code]);
  const resetLanguage = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* continue */ }
    setCode(null);
    document.documentElement.lang = 'en';
  };
  const setLanguage = (nextCode: string) => {
    if (!LANGUAGES.some((item) => item.code === nextCode)) return;
    try { localStorage.setItem(STORAGE_KEY, nextCode); } catch { /* continue */ }
    setCode(nextCode);
    document.documentElement.lang = nextCode;
  };
  return <LanguageContext.Provider value={{ language, setLanguage, changeLanguage: setLanguage, resetLanguage, needsSelection: !language }}>{children}</LanguageContext.Provider>;
}
export function useLanguage() { const ctx = useContext(LanguageContext); if (!ctx) throw new Error('useLanguage must be used within LanguageProvider'); return ctx; }
