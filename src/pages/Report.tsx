import { useRef } from 'react';
import { FileBarChart, Download, FileText, ShieldCheck, Lightbulb, Scale } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { useDocument } from '@/context/DocumentContext';
import type { PageId } from '@/components/Navbar';
import { useLanguage } from '@/context/LanguageContext';
import { useT } from '@/i18n';

export default function Report({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const reportRef = useRef<HTMLDivElement>(null);
  const { analysis, fileName } = useDocument();
  const { language } = useLanguage();
  const t = useT(language);

  if (!analysis) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-800">{t('noReport')}</h1>
        <p className="mt-3 text-slate-600">{t('noReportText')}</p>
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
  const code = language?.code || 'en';
  const localizedRisk = riskScore >= 70 ? ({en:'High Risk',hi:'उच्च जोखिम',mr:'उच्च जोखीम',ta:'அதிக ஆபத்து',te:'అధిక ప్రమాదం',kn:'ಹೆಚ್ಚಿನ ಅಪಾಯ',gu:'ઉચ્ચ જોખમ',bn:'উচ্চ ঝুঁকি',ml:'ഉയർന്ന അപകടസാധ്യത',pa:'ਉੱਚ ਜੋਖਮ',or:'ଉଚ୍ଚ ବିପଦ'} as Record<string,string>)[code] : riskScore >= 40 ? ({en:'Medium Risk',hi:'मध्यम जोखिम',mr:'मध्यम जोखीम',ta:'நடுத்தர ஆபத்து',te:'మధ్యస్థ ప్రమాదం',kn:'ಮಧ್ಯಮ ಅಪಾಯ',gu:'મધ્યમ જોખમ',bn:'মাঝারি ঝুঁকি',ml:'മിതമായ അപകടസാധ്യത',pa:'ਦਰਮਿਆਨਾ ਜੋਖਮ',or:'ମଧ୍ୟମ ବିପଦ'} as Record<string,string>)[code] : ({en:'Low Risk',hi:'कम जोखिम',mr:'कमी जोखीम',ta:'குறைந்த ஆபத்து',te:'తక్కువ ప్రమాదం',kn:'ಕಡಿಮೆ ಅಪಾಯ',gu:'ઓછું જોખમ',bn:'কম ঝুঁকি',ml:'കുറഞ്ഞ അപകടസാധ്യത',pa:'ਘੱਟ ਜੋਖਮ',or:'କମ ବିପଦ'} as Record<string,string>)[code];

  const buildReportText = () => {
    const lines: string[] = [];
    lines.push('========================================');
    lines.push('          NyayaAI — Document Report       ');
    lines.push('========================================');
    lines.push('');
    lines.push(`Document: ${fileName ?? 'Sample_Rental_Agreement.pdf'}`);
    lines.push(`Generated: ${new Date().toLocaleString()}`);
    lines.push('');
    lines.push('--- SUMMARY ---');
    lines.push(summary);
    lines.push('');
    lines.push('--- RISK SCORE ---');
    lines.push(`${riskScore}/100 (${localizedRisk})`);
    lines.push('');
    lines.push('--- DETECTED CLAUSES ---');
    clauses.forEach((c) => {
      lines.push(`• ${c.name} [${c.severity.toUpperCase()}]`);
      lines.push(`  ${c.detail}`);
    });
    lines.push('');
    lines.push('--- SUGGESTIONS ---');
    suggestions.forEach((s) => lines.push(`• ${s}`));
    lines.push('');
    lines.push('========================================');
    lines.push('NyayaAI — Understand Before You Sign.');
    return lines.join('\n');
  };

  const downloadReport = () => {
    const text = buildReportText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'NyayaAI_Report.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadPdf = async () => {
    if (!reportRef.current) return;
    await html2pdf().set({
      margin: 0.45,
      filename: `NyayaAI-${(fileName || 'Document').replace(/[^a-z0-9._-]+/gi, '_')}-Report.pdf`,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
    }).from(reportRef.current).save();
  };

  return (
    <div ref={reportRef} className="mx-auto max-w-4xl bg-white px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <FileBarChart className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{t('report')}</h1>
            <p className="text-sm text-slate-500">{fileName ?? 'Sample_Rental_Agreement.pdf'}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={downloadReport}
            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition-all hover:scale-105 hover:bg-blue-50"
          >
            <Download className="h-4 w-4" />
            Download TXT
          </button>
          <button
            onClick={downloadPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:scale-105"
          >
            <FileText className="h-4 w-4" />
            {t('downloadPdf')}
          </button>
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
        <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-600"/><h2 className="font-semibold text-slate-800">{language?.code === 'mr' ? 'वैध कायदेशीर दस्तऐवज' : language?.code === 'hi' ? 'मान्य कानूनी दस्तावेज़' : 'Valid Legal Document'}</h2></div>
        <p className="mt-1 text-sm text-slate-600">{analysis.documentType}</p>
      </div>
      <div className="space-y-6">
        {/* {t('summary')} */}
        <section className="rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="mb-3 flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-800">{t('summary')}</h2>
          </div>
          <p className="leading-relaxed text-slate-700">{summary}</p>
        </section>

        {/* Risk score */}
        <section className="rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="mb-3 flex items-center gap-2">
            <Scale className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-800">{t('riskScore')}</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className={`text-4xl font-extrabold ${riskScore >= 70 ? 'text-red-600' : 'text-amber-500'}`}>
              {riskScore}/100
            </span>
            <span
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                riskScore >= 70 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
              }`}
            >
              {localizedRisk}
            </span>
          </div>
        </section>

        {/* Clauses */}
        <section className="rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-800">{t('detectedClauses')}</h2>
          </div>
          <ul className="space-y-3">
            {clauses.map((c) => (
              <li key={c.name} className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500" />
                <div>
                  <span className="font-semibold text-slate-800">{c.name}</span>
                  <span className="ml-2 text-xs font-medium uppercase text-slate-400">
                    {c.severity === 'high' ? 'High' : c.severity === 'medium' ? 'Medium' : 'Low'}
                  </span>
                  <p className="text-sm text-slate-600">{c.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {analysis.fraudIndicators.length > 0 && (
          <section className="rounded-2xl border border-red-100 bg-red-50/60 p-6">
            <div className="mb-4 flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-red-600"/><h2 className="text-lg font-semibold text-slate-800">{language?.code === 'mr' ? 'फसवणुकीचे संकेत' : language?.code === 'hi' ? 'धोखाधड़ी के संकेत' : 'Fraud Indicators'}</h2></div>
            <ul className="space-y-2">{analysis.fraudIndicators.map((item,i)=><li key={i} className="text-sm text-slate-700">• {item}</li>)}</ul>
          </section>
        )}
        {/* {t('suggestions')} */}
        <section className="rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-800">{t('suggestions')}</h2>
          </div>
          <ul className="space-y-3">
            {suggestions.map((s, i) => (
              <li key={i} className="flex gap-3 text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500" />
                {s}
              </li>
            ))}
          </ul>
        </section>
        <p className="pt-2 text-xs text-slate-500">{analysis.disclaimer}</p>
        <p className="text-xs font-semibold text-slate-500">YN INNOVATORS • NyayaAI — Understand Before You Sign.</p>
      </div>
    </div>
  );
}
