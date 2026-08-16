import { Scale, FileText, ShieldCheck, MessageSquare, Lightbulb } from 'lucide-react';
import type { PageId } from '@/components/Navbar';
import { useLanguage } from '@/context/LanguageContext';
import { useT } from '@/i18n';

export default function About({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { language } = useLanguage();
  const t = useT(language);
  const features = [
    {
      Icon: FileText,
      title: "Astra Innovator's Powered Simplification",
      desc: 'NyayaAI converts dense legal jargon into clear, plain-language summaries so anyone can understand what they are agreeing to.',
    },
    {
      Icon: ShieldCheck,
      title: t('clauseDetection'),
      desc: 'Our model automatically identifies key clauses — payment, termination, penalty, confidentiality — and flags their severity.',
    },
    {
      Icon: Scale,
      title: t('riskAnalysis'),
      desc: 'Each document receives a transparent risk score with actionable suggestions, helping you negotiate or walk away with confidence.',
    },
    {
      Icon: MessageSquare,
      title: t('chat'),
      desc: 'Chat directly with your document. Ask questions in natural language and get instant, context-aware answers.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 shadow-lg shadow-blue-500/30">
          <Scale className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-slate-800 sm:text-4xl">
          {t('about')} NyayaAI
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
          NyayaAI helps users understand legal documents <em>before</em> they sign them —
          using Astra Innovator's powered simplification, clause detection, and risk analysis. We believe
          everyone deserves to know what they are agreeing to, without needing a law degree.
        </p>
      </div>

      {/* Mission */}
      <section className="mt-12 rounded-2xl border border-blue-100 bg-white/80 p-8 shadow-sm backdrop-blur">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800">
          <Lightbulb className="h-5 w-5 text-blue-600" />
          Our Mission
        </h2>
        <p className="mt-3 leading-relaxed text-slate-700">
          Legal documents are everywhere — rental agreements, employment contracts, loan
          terms, terms of service. Most people sign them without fully understanding the
          obligations, penalties, or risks hidden inside. NyayaAI bridges that gap. Upload
          a document and within seconds get a plain-language summary, a risk score, the
          important clauses highlighted, and a chat assistant that answers your questions
          in real time.
        </p>
      </section>

      {/* Features */}
      <section className="mt-8 grid gap-6 sm:grid-cols-2">
        {features.map(({ Icon, title, desc }) => (
          <div
            key={title}
            className="group rounded-2xl border border-blue-100 bg-white/80 p-6 shadow-sm backdrop-blur transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/10"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
          </div>
        ))}
      </section>

      {/* How it helps */}
      <section className="mt-8 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-sky-50 p-8 shadow-sm backdrop-blur">
        <h2 className="text-xl font-bold text-slate-800">Who is it for?</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            'Tenants signing rental agreements',
            'Freelancers reviewing client contracts',
            'Borrowers reading loan terms',
          ].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-blue-100 bg-white/70 p-4 text-center text-sm font-medium text-slate-700"
            >
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-10 text-center">
        <button
          onClick={() => onNavigate('upload')}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:scale-105"
        >
          {t('getStarted')}
        </button>
      </section>


    </div>
  );
}
