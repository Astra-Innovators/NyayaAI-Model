import { useEffect, useRef, useState } from 'react';
import { Languages, Settings } from 'lucide-react';
import AppSettings from '@/components/AppSettings';
import Navbar, { type PageId } from '@/components/Navbar';
import AnimatedBackground from '@/components/AnimatedBackground';
import { DocumentProvider } from '@/context/DocumentContext';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';
import LanguageSelector from '@/components/LanguageSelector';
import Landing from '@/pages/Landing';
import Upload from '@/pages/Upload';
import Dashboard from '@/pages/Dashboard';
import Chat from '@/pages/Chat';
import Report from '@/pages/Report';
import About from '@/pages/About';
import Professionals from '@/pages/Professionals';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useDocument } from '@/context/DocumentContext';
import ErrorBoundary from '@/components/ErrorBoundary';
import { localizeExistingAnalysis } from '@/services/legalAI';

function LanguageAnalysisSync() {
  const { language } = useLanguage();
  const { analysis, setAnalysis } = useDocument();
  useEffect(() => {
    if (!analysis || !language || !('sourceLanguage' in analysis)) return;
    if (analysis.sourceLanguage === language.code) return;
    let cancelled = false;
    localizeExistingAnalysis(analysis, language).then((next) => {
      if (!cancelled && next !== analysis) setAnalysis(next);
    });
    return () => { cancelled = true; };
  }, [language?.code, analysis?.sourceLanguage]);
  return null;
}

function AppContent() {
  const { user } = useAuth();
  const { needsSelection, resetLanguage } = useLanguage();
  const [authMode, setAuthMode] = useState<'register'|'login'>('register');
  const [page, setPage] = useState<PageId>('landing');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  const previousUser = useRef(user);
  useEffect(() => {
    const wasLoggedOut = !previousUser.current;
    if (!user) {
      setPage('landing');
      setAuthMode('register');
    } else if (wasLoggedOut) {
      // Every fresh login starts with a deliberate language choice.
      resetLanguage();
      setLanguageOpen(false);
    }
    previousUser.current = user;
  }, [user, resetLanguage]);

  useEffect(() => {
    if (user && needsSelection) setLanguageOpen(false);
  }, [user, needsSelection]);

  useEffect(() => {
    const handler = () => setLanguageOpen(true);
    window.addEventListener('nyayaai-open-language', handler);
    return () => window.removeEventListener('nyayaai-open-language', handler);
  }, []);

  const navigate = (p: PageId) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  if (!user) {
    return authMode === 'register'
      ? <Register onLogin={()=>setAuthMode('login')} onSuccess={()=>setAuthMode('login')} />
      : <Login onRegister={()=>setAuthMode('register')} onSuccess={()=>setPage('landing')} />;
  }

  return (
    <>
      {needsSelection && user
        ? <LanguageSelector open={true} firstLaunch onClose={() => {}} />
        : <LanguageSelector open={languageOpen} onClose={() => setLanguageOpen(false)} />}
      <DocumentProvider>
        <LanguageAnalysisSync />
        <AnimatedBackground />
        <div className="min-h-screen">
          {page !== 'landing' && <Navbar current={page} onNavigate={navigate} />}
          {page === 'landing' && <div className="fixed right-4 top-4 z-50 flex gap-2">
            <button onClick={()=>setLanguageOpen(true)} className="rounded-xl border border-blue-100 bg-white/90 p-3 text-blue-600 shadow-sm backdrop-blur" title="Language"><Languages className="h-5 w-5"/></button>
            <button onClick={()=>setSettingsOpen(true)} className="rounded-xl border border-blue-100 bg-white/90 p-3 text-slate-600 shadow-sm backdrop-blur" title="Settings"><Settings className="h-5 w-5"/></button>
          </div>}
          <main>
            {page==='landing' && <Landing onNavigate={navigate}/>}
            {page==='upload' && <Upload onNavigate={navigate}/>}
            {page==='dashboard' && <Dashboard onNavigate={navigate}/>}
            {page==='chat' && <Chat onNavigate={navigate}/>}
            {page==='professionals' && <Professionals onNavigate={navigate}/>}
            {page==='report' && <Report onNavigate={navigate}/>}
            {page==='about' && <About onNavigate={navigate}/>}
          </main>
        </div>
      </DocumentProvider>
      <AppSettings open={settingsOpen} onClose={()=>setSettingsOpen(false)} onOpenLanguage={()=>{setSettingsOpen(false);setLanguageOpen(true)}} />
    </>
  );
}

function App() {
  return <AuthProvider><LanguageProvider><AppContent/></LanguageProvider></AuthProvider>;
}
export default App;
