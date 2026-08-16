import { useState } from 'react';
import { Briefcase, CheckCircle2, MessageCircle, Phone, ShieldCheck, Star, UserRound, Video } from 'lucide-react';
import type { PageId } from '@/components/Navbar';
import { useLanguage } from '@/context/LanguageContext';

type Mode = 'chat' | 'call' | 'video' | null;

const lawyers = [
  { name: 'Adv. Priya Sharma', area: 'Contracts & Property', rating: '4.9', fee: '₹199 / chat', languages: 'English • Hindi • Marathi', initials: 'PS' },
  { name: 'Adv. Rahul Deshmukh', area: 'Civil & Consumer Law', rating: '4.8', fee: '₹249 / chat', languages: 'English • Hindi • Marathi', initials: 'RD' },
  { name: 'Adv. Ananya Iyer', area: 'Employment & Agreements', rating: '4.9', fee: '₹299 / chat', languages: 'English • Tamil • Telugu', initials: 'AI' },
];

const text: Record<string, Record<string, string>> = {
  en: {
    title: 'Chat with Professionals',
    subtitle: 'Still unsure about the AI summary? Connect with an affordable legal professional.',
    trusted: 'Verified professionals',
    choose: 'Choose a professional',
    available: 'Available now',
    chat: 'Chat',
    call: 'Call',
    video: 'Video Call',
    send: 'Send',
    placeholder: 'Type your legal question…',
    opportunity: 'An opportunity for lawyers',
    opportunityText: 'NyayaAI can connect local legal professionals with people who need affordable, accessible help.',
    join: 'Join as a legal professional',
    note: 'Professional services are independent. NyayaAI does not replace a lawyer.',
    callTitle: 'Call request ready',
    callText: 'This prototype reserves a low-cost call slot. A real calling provider can be connected before production.',
    videoTitle: 'Video consultation',
    videoText: 'A secure video-room provider can be connected here for paid consultations.',
    request: 'Request',
    greeting: 'Hello! Share your legal question or the clause you are unsure about.',
    back: '← Back to Saarthi',
  },
  hi: {
    title: 'पेशेवरों से चैट करें',
    subtitle: 'AI सारांश पर अभी भी संदेह है? किफायती कानूनी पेशेवर से जुड़ें।',
    trusted: 'सत्यापित पेशेवर',
    choose: 'पेशेवर चुनें',
    available: 'अभी उपलब्ध',
    chat: 'चैट',
    call: 'कॉल',
    video: 'वीडियो कॉल',
    send: 'भेजें',
    placeholder: 'अपना कानूनी प्रश्न लिखें…',
    opportunity: 'वकीलों के लिए अवसर',
    opportunityText: 'NyayaAI स्थानीय कानूनी पेशेवरों को किफायती सहायता चाहने वाले लोगों से जोड़ सकता है।',
    join: 'कानूनी पेशेवर के रूप में जुड़ें',
    note: 'पेशेवर सेवाएँ स्वतंत्र हैं। NyayaAI वकील की जगह नहीं लेता।',
    callTitle: 'कॉल अनुरोध तैयार है',
    callText: 'यह प्रोटोटाइप कम लागत वाली कॉल स्लॉट का अनुरोध दिखाता है।',
    videoTitle: 'वीडियो परामर्श',
    videoText: 'भुगतान वाले परामर्श के लिए सुरक्षित वीडियो सेवा जोड़ी जा सकती है।',
    request: 'अनुरोध करें',
    greeting: 'नमस्ते! अपना कानूनी प्रश्न या वह क्लॉज साझा करें जिसके बारे में आप unsure हैं।',
    back: '← Saarthi पर वापस जाएँ',
  },
  mr: {
    title: 'व्यावसायिक वकिलांशी चॅट करा',
    subtitle: 'AI सारांशाबद्दल अजूनही शंका आहे? परवडणाऱ्या कायदेशीर तज्ज्ञाशी संपर्क साधा.',
    trusted: 'सत्यापित तज्ज्ञ',
    choose: 'तज्ज्ञ निवडा',
    available: 'आत्ता उपलब्ध',
    chat: 'चॅट',
    call: 'कॉल',
    video: 'व्हिडिओ कॉल',
    send: 'पाठवा',
    placeholder: 'तुमचा कायदेशीर प्रश्न लिहा…',
    opportunity: 'वकिलांसाठी संधी',
    opportunityText: 'NyayaAI स्थानिक कायदेशीर तज्ज्ञांना परवडणारी मदत शोधणाऱ्या लोकांशी जोडू शकते.',
    join: 'कायदेशीर तज्ज्ञ म्हणून सामील व्हा',
    note: 'व्यावसायिक सेवा स्वतंत्र आहेत. NyayaAI वकिलांची जागा घेत नाही.',
    callTitle: 'कॉल विनंती तयार आहे',
    callText: 'हा प्रोटोटाइप कमी किमतीच्या कॉल स्लॉटची विनंती दाखवतो.',
    videoTitle: 'व्हिडिओ सल्लामसलत',
    videoText: 'सशुल्क सल्ल्यासाठी सुरक्षित व्हिडिओ सेवा जोडता येईल.',
    request: 'विनंती करा',
    greeting: 'नमस्कार! तुमचा कायदेशीर प्रश्न किंवा ज्या कलमाबद्दल शंका आहे ते शेअर करा.',
    back: '← Saarthi कडे परत',
  },
};

export default function Professionals({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { language } = useLanguage();
  const t = text[language?.code || 'en'] || text.en;
  const [selected, setSelected] = useState(lawyers[0]);
  const [mode, setMode] = useState<Mode>(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<string[]>([]);

  const submitMessage = (event: React.FormEvent) => {
    event.preventDefault();
    const value = message.trim();
    if (!value) return;
    setMessages((items) => [...items, value]);
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="mb-8 rounded-3xl border border-blue-100 bg-white/90 p-7 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
              <ShieldCheck className="h-4 w-4" /> {t.trusted}
            </div>
            <h1 className="text-3xl font-extrabold text-slate-800">{t.title}</h1>
            <p className="mt-3 max-w-2xl text-slate-600">{t.subtitle}</p>
            <p className="mt-4 text-sm font-semibold text-slate-500">{t.note}</p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 p-6 text-white lg:max-w-sm">
            <Briefcase className="mb-3 h-7 w-7" />
            <h2 className="text-xl font-bold">{t.opportunity}</h2>
            <p className="mt-2 text-sm leading-relaxed text-blue-50">{t.opportunityText}</p>
            <button type="button" className="mt-5 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-700">{t.join}</button>
          </div>
        </div>
      </section>

      <h2 className="mb-4 text-xl font-bold text-slate-800">{t.choose}</h2>
      <div className="grid gap-5 lg:grid-cols-3">
        {lawyers.map((lawyer) => (
          <button
            type="button"
            key={lawyer.name}
            onClick={() => setSelected(lawyer)}
            className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              selected.name === lawyer.name ? 'border-blue-400 ring-2 ring-blue-100' : 'border-blue-100'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">{lawyer.initials}</div>
              <div>
                <h3 className="font-bold text-slate-800">{lawyer.name}</h3>
                <p className="text-sm text-slate-500">{lawyer.area}</p>
                <div className="mt-2 flex items-center gap-1 text-sm font-semibold text-amber-600">
                  <Star className="h-4 w-4 fill-current" /> {lawyer.rating}
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <p>{lawyer.languages}</p>
              <p className="font-semibold text-blue-700">{lawyer.fee}</p>
              <p className="flex items-center gap-1 text-emerald-600"><CheckCircle2 className="h-4 w-4" /> {t.available}</p>
            </div>
          </button>
        ))}
      </div>

      <section className="mt-8 rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <UserRound className="h-5 w-5 text-blue-600" />
              <h2 className="text-xl font-bold text-slate-800">{selected.name}</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">{selected.area} • {selected.languages}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setMode('chat')} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"><MessageCircle className="h-4 w-4" /> {t.chat}</button>
            <button type="button" onClick={() => setMode('call')} className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-2.5 text-sm font-bold text-blue-700"><Phone className="h-4 w-4" /> {t.call}</button>
            <button type="button" onClick={() => setMode('video')} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700"><Video className="h-4 w-4" /> {t.video}</button>
          </div>
        </div>

        {mode === 'chat' && (
          <div className="mt-6 rounded-2xl bg-slate-50 p-5">
            <p className="mb-4 rounded-xl bg-white p-3 text-sm text-slate-600">{t.greeting}</p>
            <div className="space-y-2">
              {messages.map((item, index) => <p key={`${item}-${index}`} className="ml-auto max-w-xl rounded-xl bg-blue-600 p-3 text-sm text-white">{item}</p>)}
            </div>
            <form onSubmit={submitMessage} className="mt-4 flex gap-2">
              <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder={t.placeholder} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400" />
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white">{t.send}</button>
            </form>
          </div>
        )}

        {mode === 'call' && (
          <div className="mt-6 rounded-2xl bg-blue-50 p-6 text-center">
            <Phone className="mx-auto h-8 w-8 text-blue-600" />
            <h3 className="mt-3 text-lg font-bold text-slate-800">{t.callTitle}</h3>
            <p className="mt-1 text-sm text-slate-600">{t.callText}</p>
            <button type="button" onClick={() => setMode(null)} className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">{t.request}</button>
          </div>
        )}

        {mode === 'video' && (
          <div className="mt-6 rounded-2xl bg-slate-50 p-6 text-center">
            <Video className="mx-auto h-8 w-8 text-blue-600" />
            <h3 className="mt-3 text-lg font-bold text-slate-800">{t.video}</h3>
            <p className="mt-1 text-sm text-slate-600">{t.videoText}</p>
            <button type="button" onClick={() => setMode(null)} className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">{t.request}</button>
          </div>
        )}
      </section>

      <button type="button" onClick={() => onNavigate('chat')} className="mt-8 text-sm font-semibold text-blue-700 hover:underline">{t.back}</button>
    </div>
  );
}
