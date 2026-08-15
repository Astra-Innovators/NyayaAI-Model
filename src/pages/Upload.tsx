import { useRef, useState } from 'react';
import { UploadCloud, FileText, Loader2, Sparkles, X, AlertCircle, ShieldCheck } from 'lucide-react';
import { useDocument } from '@/context/DocumentContext';
import { useLanguage } from '@/context/LanguageContext';
import { analyzeLegalDocument } from '@/services/legalAI';
import type { PageId } from '@/components/Navbar';
import { useT } from '@/i18n';

export default function Upload({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { fileName, file, setFile, setAnalyzed, setAnalysis, loadDemo, analyzing, progress, stage, setAnalyzing, setProgress, setStage, error, setError } = useDocument();
  const { language } = useLanguage();
  const t = useT(language);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const stageText: Record<string, Record<string, string>> = {
    reading: { en:'Reading document', hi:'दस्तावेज़ पढ़ा जा रहा है', mr:'दस्तऐवज वाचत आहे', ta:'ஆவணம் படிக்கப்படுகிறது', te:'పత్రాన్ని చదువుతోంది', kn:'ದಾಖಲೆಯನ್ನು ಓದುತ್ತಿದೆ', gu:'દસ્તાવેજ વાંચી રહ્યું છે', bn:'নথি পড়া হচ্ছে', ml:'രേഖ വായിക്കുന്നു', pa:'ਦਸਤਾਵੇਜ਼ ਪੜ੍ਹਿਆ ਜਾ ਰਿਹਾ ਹੈ', or:'ଦସ୍ତାବେଜ ପଢ଼ାଯାଉଛି' },
    validating: { en:'Validating document', hi:'दस्तावेज़ की वैधता जाँची जा रही है', mr:'दस्तऐवजाची वैधता तपासत आहे', ta:'ஆவணத்தின் செல்லுபடியாகும் தன்மை சரிபார்க்கப்படுகிறது', te:'పత్రం చెల్లుబాటును తనిఖీ చేస్తోంది', kn:'ದಾಖಲೆಯ ಮಾನ್ಯತೆಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ', gu:'દસ્તાવેજની માન્યતા તપાસી રહ્યું છે', bn:'নথির বৈধতা যাচাই করা হচ্ছে', ml:'രേഖയുടെ സാധുത പരിശോധിക്കുന്നു', pa:'ਦਸਤਾਵੇਜ਼ ਦੀ ਵੈਧਤਾ ਜਾਂਚੀ ਜਾ ਰਹੀ ਹੈ', or:'ଦସ୍ତାବେଜ ବୈଧତା ଯାଞ୍ଚ ହେଉଛି' },
    clauses: { en:'Detecting clauses', hi:'महत्वपूर्ण धाराएँ खोजी जा रही हैं', mr:'महत्त्वाच्या कलमांचा शोध घेत आहे', ta:'முக்கிய விதிகள் கண்டறியப்படுகின்றன', te:'ముఖ్యమైన క్లాజ్‌లను గుర్తిస్తోంది', kn:'ಪ್ರಮುಖ ಷರತ್ತುಗಳನ್ನು ಪತ್ತೆಹಚ್ಚುತ್ತಿದೆ', gu:'મહત્વની કલમો શોધી રહ્યું છે', bn:'গুরুত্বপূর্ণ ধারা শনাক্ত করা হচ্ছে', ml:'പ്രധാന വ്യവസ്ഥകൾ കണ്ടെത്തുന്നു', pa:'ਮਹੱਤਵਪੂਰਨ ਧਾਰਾਵਾਂ ਲੱਭੀਆਂ ਜਾ ਰਹੀਆਂ ਹਨ', or:'ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଧାରା ଚିହ୍ନଟ ହେଉଛି' },
    analysing: { en:'Analysing document', hi:'कानूनी जोखिम का विश्लेषण किया जा रहा है', mr:'कायदेशीर जोखमीचे विश्लेषण करत आहे', ta:'சட்ட ஆபத்து பகுப்பாய்வு செய்யப்படுகிறது', te:'చట్టపరమైన ప్రమాదాన్ని విశ్లేషిస్తోంది', kn:'ಕಾನೂನು ಅಪಾಯವನ್ನು ವಿಶ್ಲೇಷಿಸುತ್ತಿದೆ', gu:'કાનૂની જોખમનું વિશ્લેષણ કરી રહ્યું છે', bn:'আইনি ঝুঁকি বিশ্লেষণ করা হচ্ছে', ml:'നിയമപരമായ അപകടസാധ്യത വിശകലനം ചെയ്യുന്നു', pa:'ਕਾਨੂੰਨੀ ਜੋਖਮ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ', or:'ଆଇନଗତ ବିପଦ ବିଶ୍ଳେଷଣ ହେଉଛି' },
    report: { en:'Preparing report', hi:'आपकी रिपोर्ट तैयार की जा रही है', mr:'तुमचा अहवाल तयार करत आहे', ta:'உங்கள் அறிக்கை தயாரிக்கப்படுகிறது', te:'మీ నివేదికను సిద్ధం చేస్తోంది', kn:'ನಿಮ್ಮ ವರದಿಯನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ', gu:'તમારો અહેવાલ તૈયાર કરી રહ્યું છે', bn:'আপনার রিপোর্ট প্রস্তুত করা হচ্ছে', ml:'നിങ്ങളുടെ റിപ്പോർട്ട് തയ്യാറാക്കുന്നു', pa:'ਤੁਹਾਡੀ ਰਿਪੋਰਟ ਤਿਆਰ ਕੀਤੀ ਜਾ ਰਹੀ ਹੈ', or:'ଆପଣଙ୍କ ରିପୋର୍ଟ ପ୍ରସ୍ତୁତ ହେଉଛି' },
  };
  const stageLabels = Object.fromEntries(Object.entries(stageText).map(([key, values]) => [key, values[language?.code || 'en'] || values.en]));
  const processingText: Record<string, string> = { en: 'NyayaAI is processing your document…', hi: 'NyayaAI आपके दस्तावेज़ को संसाधित कर रहा है…', mr: 'NyayaAI तुमच्या दस्तऐवजावर प्रक्रिया करत आहे…', ta: 'NyayaAI உங்கள் ஆவணத்தை செயலாக்குகிறது…', te: 'NyayaAI మీ పత్రాన్ని ప్రాసెస్ చేస్తోంది…', kn: 'NyayaAI ನಿಮ್ಮ ದಾಖಲೆಯನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸುತ್ತಿದೆ…', gu: 'NyayaAI તમારા દસ્તાવેજ પર પ્રક્રિયા કરી રહ્યું છે…', bn: 'NyayaAI আপনার নথি প্রক্রিয়া করছে…', ml: 'NyayaAI നിങ്ങളുടെ രേഖ പ്രോസസ്സ് ചെയ്യുന്നു…', pa: 'NyayaAI ਤੁਹਾਡੇ ਦਸਤਾਵੇਜ਼ ਦੀ ਪ੍ਰਕਿਰਿਆ ਕਰ ਰਿਹਾ ਹੈ…', or: 'NyayaAI ଆପଣଙ୍କ ଦସ୍ତାବେଜ ପ୍ରକ୍ରିୟା କରୁଛି…' };
  const processingDetail: Record<string, string> = { en: 'Detecting clauses • analysing document • checking validity • preparing report', hi: 'धाराएँ खोजी जा रही हैं • दस्तावेज़ का विश्लेषण • वैधता की जाँच • रिपोर्ट तैयार', mr: 'कलमे शोधणे • दस्तऐवजाचे विश्लेषण • वैधता तपासणे • अहवाल तयार करणे', ta: 'விதிகளைக் கண்டறிதல் • ஆவண பகுப்பாய்வு • செல்லுபடியாகும் தன்மை சரிபார்ப்பு • அறிக்கை தயாரித்தல்', te: 'క్లాజ్‌ల గుర్తింపు • పత్ర విశ్లేషణ • చెల్లుబాటు తనిఖీ • నివేదిక తయారీ', kn: 'ಷರತ್ತು ಪತ್ತೆ • ದಾಖಲೆ ವಿಶ್ಲೇಷಣೆ • ಮಾನ್ಯತೆ ಪರಿಶೀಲನೆ • ವರದಿ ತಯಾರಿ', gu: 'કલમો શોધવી • દસ્તાવેજ વિશ્લેષણ • માન્યતા તપાસ • અહેવાલ તૈયાર', bn: 'ধারা শনাক্ত • নথি বিশ্লেষণ • বৈধতা যাচাই • রিপোর্ট প্রস্তুত', ml: 'വ്യവസ്ഥകൾ കണ്ടെത്തൽ • രേഖ വിശകലനം • സാധുത പരിശോധിക്കൽ • റിപ്പോർട്ട് തയ്യാറാക്കൽ', pa: 'ਧਾਰਾਵਾਂ ਲੱਭਣਾ • ਦਸਤਾਵੇਜ਼ ਵਿਸ਼ਲੇਸ਼ਣ • ਵੈਧਤਾ ਜਾਂਚ • ਰਿਪੋਰਟ ਤਿਆਰ', or: 'ଧାରା ଚିହ୍ନଟ • ଦସ୍ତାବେଜ ବିଶ୍ଳେଷଣ • ବୈଧତା ଯାଞ୍ଚ • ରିପୋର୍ଟ ପ୍ରସ୍ତୁତି' };

  const handleFile = (nextFile: File | undefined) => {
    if (!nextFile) return;
    const supported = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!supported.includes(nextFile.type)) {
      setError(t('fileTypes')); 
      return;
    }
    setError(null);
    setFile(nextFile);
    setAnalyzed(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const analyze = async () => {
    if (!file || !language) return;
    setAnalyzing(true);
    setProgress(4);
    setStage('reading');
    setError(null);
    const stages: Array<[number,string]> = [[18,'reading'],[36,'validating'],[58,'clauses'],[78,'analysing'],[91,'report']];
    let index = 0;
    const timer = window.setInterval(() => {
      const [target,label] = stages[Math.min(index++, stages.length-1)];
      setProgress((current) => Math.min(target, current + 6));
      setStage(label);
      if (index >= stages.length) window.clearInterval(timer);
    }, 850);
    try {
      const result = await analyzeLegalDocument(file, language);
      window.clearInterval(timer);
      setProgress(100);
      if (!result.isLegalDocument) {
        setStage('validating');
        const invalid: Record<string,string> = { en:'Please upload a valid legal document.', hi:'कृपया एक वैध कानूनी दस्तावेज़ अपलोड करें।', mr:'कृपया वैध कायदेशीर दस्तऐवज अपलोड करा.', ta:'தயவுசெய்து செல்லுபடியாகும் சட்ட ஆவணத்தைப் பதிவேற்றவும்.', te:'దయచేసి చెల్లుబాటు అయ్యే చట్టపరమైన పత్రాన్ని అప్‌లోడ్ చేయండి.', kn:'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಕಾನೂನು ದಾಖಲೆಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.', gu:'કૃપા કરીને માન્ય કાનૂની દસ્તાવેજ અપલોડ કરો.', bn:'অনুগ্রহ করে একটি বৈধ আইনি নথি আপলোড করুন।', ml:'ദയവായി സാധുവായ ഒരു നിയമ രേഖ അപ്‌ലോഡ് ചെയ്യുക.', pa:'ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਵੈਧ ਕਾਨੂੰਨੀ ਦਸਤਾਵੇਜ਼ ਅੱਪਲੋਡ ਕਰੋ।', or:'ଦୟାକରି ଏକ ବୈଧ ଆଇନଗତ ଦସ୍ତାବେଜ ଅପଲୋଡ୍ କରନ୍ତୁ।' }[language.code] || 'Please upload a valid legal document.';
        setError(invalid);
        setAnalyzed(false);
        return;
      }
      setAnalysis(result);
      onNavigate('dashboard');
    } catch (err) {
      window.clearInterval(timer);
      setError(err instanceof Error ? err.message : 'Unable to analyze the document.');
      setAnalyzed(false);
    } finally {
      setAnalyzing(false);
      window.setTimeout(() => { setProgress(0); setStage(''); }, 500);
    }
  };

  const clearFile = () => {
    setFile(null);
    setAnalyzed(false);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          <ShieldCheck className="h-3.5 w-3.5" /> {t('language')} — AI {language?.nativeName}
        </div>
        <h1 className="mt-4 text-3xl font-bold text-slate-800 sm:text-4xl">{t('uploadTitle')}</h1>
        <p className="mt-3 text-slate-600">
          {t('uploadText')}
        </p>
      </div>

      {!fileName && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`mt-10 cursor-pointer rounded-2xl border-2 border-dashed bg-white/70 p-12 text-center backdrop-blur transition-all ${
            dragging ? 'scale-[1.01] border-blue-500 bg-blue-50/80' : 'border-blue-200 hover:border-blue-400 hover:bg-blue-50/50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <UploadCloud className="h-8 w-8" />
          </div>
          <p className="text-lg font-semibold text-slate-700">{t('dropText')}</p>
          <p className="mt-1 text-sm text-slate-500">{t('fileTypes')}</p>
        </div>
      )}

      {fileName && (
        <div className="mt-10 rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileText className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-800">{fileName}</p>
                <p className="text-sm text-slate-500">{t('readyGemini')}</p>
              </div>
            </div>
            {!analyzing && (
              <button onClick={clearFile} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Remove file">
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {analyzing ? (
            <div className="mt-6 rounded-xl bg-blue-50 px-5 py-5 text-blue-700">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3"><Loader2 className="h-5 w-5 animate-spin" /><span className="font-semibold">{processingText[language?.code || 'en'] || processingText.en}</span></div>
                <span className="text-lg font-extrabold">{progress}%</span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-blue-100"><div className="h-full rounded-full bg-blue-600 transition-all duration-500" style={{width:`${progress}%`}}/></div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-blue-700 sm:grid-cols-5">
                {Object.entries(stageLabels).map(([key,label])=><div key={key} className={`rounded-lg px-2 py-2 ${stage===key ? 'bg-white font-bold shadow-sm' : 'opacity-60'}`}>{label}</div>)}
              </div>
            </div>
          ) : (
            <button
              onClick={analyze}
              disabled={!file || !language}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              <Sparkles className="h-5 w-5" /> Analyse Document
            </button>
          )}
        </div>
      )}

      <div className="mt-6 flex items-start gap-2 rounded-xl border border-slate-200 bg-white/60 p-4 text-xs leading-5 text-slate-500">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <span>Gemini is configured through the project's environment variable. For public production, move the Gemini request behind a server-side API.</span>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        {t('demoPrompt')}{' '}
        <button
          onClick={() => {
            loadDemo();
            onNavigate('dashboard');
          }}
          className="font-semibold text-blue-600 underline-offset-2 hover:underline"
        >
          {t('loadDemo')}
        </button>
      </p>
    </div>
  );
}
