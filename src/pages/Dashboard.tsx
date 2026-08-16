import { AlertTriangle, ShieldAlert, ShieldCheck, FileText, Lightbulb, MessageSquare, FileBarChart } from 'lucide-react';
import { useDocument } from '@/context/DocumentContext';
import type { PageId } from '@/components/Navbar';
import { useLanguage } from '@/context/LanguageContext';
import { useT } from '@/i18n';

const severityStyles: Record<string, string> = {
  high: 'bg-red-50 text-red-700 border-red-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};
const severityLabels: Record<string, Record<string,string>> = {
  high:{en:'High',hi:'उच्च',mr:'उच्च',ta:'அதிக',te:'అధిక',kn:'ಹೆಚ್ಚಿನ',gu:'ઉચ્ચ',bn:'উচ্চ',ml:'ഉയർന്ന',pa:'ਉੱਚ',or:'ଉଚ୍ଚ'},
  medium:{en:'Medium',hi:'मध्यम',mr:'मध्यम',ta:'நடுத்தர',te:'మధ్యస్థ',kn:'ಮಧ್ಯಮ',gu:'મધ્યમ',bn:'মাঝারি',ml:'മിതമായ',pa:'ਦਰਮਿਆਨਾ',or:'ମଧ୍ୟମ'},
  low:{en:'Low',hi:'कम',mr:'कमी',ta:'குறைந்த',te:'తక్కువ',kn:'ಕಡಿಮೆ',gu:'ઓછું',bn:'কম',ml:'കുറഞ്ഞ',pa:'ਘੱਟ',or:'କମ'},
};


export default function Dashboard({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { analysis, fileName } = useDocument();
  const { language } = useLanguage();
  const t = useT(language);

  if (!analysis) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-800">{t('noAnalysis')}</h1>
        <p className="mt-3 text-slate-600">{t('noAnalysisText')}</p>
        <button
          onClick={() => onNavigate('upload')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg transition-all hover:scale-105"
        >
          {t('goUpload')}
        </button>
      </div>
    );
  }

  const { riskScore, riskLevel, summary, clauses, suggestions } = analysis;
  const localizedRisk = riskScore >= 70 ? ({mr:'उच्च जोखीम',hi:'उच्च जोखिम',ta:'அதிக ஆபத்து',te:'అధిక ప్రమాదం',kn:'ಹೆಚ್ಚಿನ ಅಪಾಯ',gu:'ઉચ્ચ જોખમ',bn:'উচ্চ ঝুঁকি',ml:'ഉയർന്ന അപകടസാധ്യത',pa:'ਉੱਚ ਜੋਖਮ',or:'ଉଚ୍ଚ ବିପଦ',en:'High Risk'} as Record<string,string>)[language?.code || 'en'] : riskScore >= 40 ? ({mr:'मध्यम जोखीम',hi:'मध्यम जोखिम',ta:'நடுத்தர ஆபத்து',te:'మధ్యస్థ ప్రమాదం',kn:'ಮಧ್ಯಮ ಅಪಾಯ',gu:'મધ્યમ જોખમ',bn:'মাঝারি ঝুঁকি',ml:'മിതമായ അപകടസാധ്യത',pa:'ਦਰਮਿਆਨਾ ਜੋਖਮ',or:'ମଧ୍ୟମ ବିପଦ',en:'Medium Risk'} as Record<string,string>)[language?.code || 'en'] : ({mr:'कमी जोखीम',hi:'कम जोखिम',ta:'குறைந்த ஆபத்து',te:'తక్కువ ప్రమాదం',kn:'ಕಡಿಮೆ ಅಪಾಯ',gu:'ઓછું જોખમ',bn:'কম ঝুঁকি',ml:'കുറഞ്ഞ അപകടസാധ്യത',pa:'ਘੱਟ ਜੋਖਮ',or:'କମ ବିପଦ',en:'Low Risk'} as Record<string,string>)[language?.code || 'en'];
  const scoreColor =
    riskScore >= 70 ? 'text-red-600' : riskScore >= 40 ? 'text-amber-500' : 'text-emerald-600';
  const ringColor =
    riskScore >= 70 ? 'stroke-red-500' : riskScore >= 40 ? 'stroke-amber-500' : 'stroke-emerald-500';
  const RiskIcon = riskScore >= 70 ? ShieldAlert : riskScore >= 40 ? AlertTriangle : ShieldCheck;

  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (riskScore / 100) * circumference;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 sm:text-4xl">{t('analysisDashboard')}</h1>
        <p className="mt-2 text-slate-600">
          {fileName ? `Document: ${fileName}` : 'Demo document analysis'}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Risk score */}
        <div className="rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="mb-4 flex items-center gap-2">
            <RiskIcon className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-800">{t('riskScore')}</h2>
          </div>
          <div className="flex flex-col items-center">
            <div className="relative h-40 w-40">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  className="fill-none stroke-slate-100"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  className={`fill-none ${ringColor}`}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-4xl font-extrabold ${scoreColor}`}>{riskScore}</span>
                <span className="text-sm text-slate-400">/ 100</span>
              </div>
            </div>
            <span
              className={`mt-4 rounded-full px-4 py-1.5 text-sm font-semibold ${
                riskScore >= 70
                  ? 'bg-red-100 text-red-700'
                  : riskScore >= 40
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {localizedRisk}
            </span>
          </div>
        </div>

        {/* Summary */}
        <div className="rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-800">{t('simpleSummary')}</h2>
          </div>
          <p className="text-base leading-relaxed text-slate-700">{summary}</p>
        </div>

        {/* Clauses */}
        <div className="rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-800">{t('importantClauses')}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {clauses.map((clause) => (
              <div
                key={clause.name}
                className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition-colors hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{clause.name}</span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      severityStyles[clause.severity]
                    }`}
                  >
                    {severityLabels[clause.severity]?.[language?.code || 'en'] || severityLabels[clause.severity]?.en}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{clause.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Suggestions */}
        <div className="rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-800">{t('aiSuggestions')}</h2>
          </div>
          <ul className="space-y-3">
            {suggestions.map((s, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => onNavigate('chat')}
          className="group flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white/80 px-6 py-4 font-semibold text-blue-700 shadow-sm backdrop-blur transition-all hover:scale-[1.02] hover:bg-blue-50"
        >
          <MessageSquare className="h-5 w-5" />
          {t('chatWithDocument')}
        </button>
        <button
          onClick={() => onNavigate('report')}
          className="group flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-4 font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02]"
        >
          <FileBarChart className="h-5 w-5" />
          {t('viewReport')}
        </button>
      </div>
    </div>
  );
}
