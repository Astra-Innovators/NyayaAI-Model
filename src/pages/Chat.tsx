import { useEffect, useRef, useState } from 'react';
import { Send, MessageSquare, Bot, User } from 'lucide-react';
import { askLegalQuestion } from '@/services/legalAI';
import { useDocument } from '@/context/DocumentContext';
import type { PageId } from '@/components/Navbar';
import { useLanguage } from '@/context/LanguageContext';
import { useT } from '@/i18n';

type Message = { role: 'user' | 'bot'; text: string };

const suggestedQuestionsKeys = ['noticeQuestion','penaltyQuestion','paymentQuestion'] as const;

const greeting: Message = {
  role: 'bot',
  text: 'Ask me anything about your analyzed document.',
};

export default function Chat({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { isAnalyzed, analysis } = useDocument();
  const { language } = useLanguage();
  const t = useT(language);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (isAnalyzed) setMessages([{ role: 'bot', text: t('chatText') }]);
    else setMessages([]);
  }, [isAnalyzed, language?.code]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || !analysis || !language) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setTyping(true);
    try {
      const answer = await askLegalQuestion(q, analysis, language);
      setMessages((m) => [...m, { role: 'bot', text: answer }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'bot', text: err instanceof Error ? err.message : 'Unable to answer right now.' }]);
    } finally {
      setTyping(false);
    }
  };

  if (!isAnalyzed) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-800">{t('noChat')}</h1>
        <p className="mt-3 text-slate-600">{t('noChatText')}</p>
        <button
          onClick={() => onNavigate('upload')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg transition-all hover:scale-105"
        >
          {t('goUpload')}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          <span className="sr-only">Saarthi</span><MessageSquare className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Saarthi</h1>
          <p className="text-sm text-slate-500">Your AI legal assistant — ask about your analyzed document.</p>
        </div>
      </div>

      <div className="flex h-[60vh] min-h-[420px] flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white/80 shadow-sm backdrop-blur">
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                  m.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-100 text-blue-600'
                }`}
              >
                {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-1 rounded-2xl bg-slate-100 px-4 py-3">
                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
              </div>
            </div>
          )}
        </div>

        {/* Suggested questions */}
        {messages.length <= 1 && (
          <div className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-3">
            {suggestedQuestionsKeys.map((key) => { const q = t(key); return (
              <button
                key={q}
                onClick={() => send(q)}
                className="rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-sm text-blue-700 transition-colors hover:bg-blue-100"
              >
                {q}
              </button>
            ); })}
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2 border-t border-slate-100 p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('askPlaceholder')}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm transition-all hover:scale-105 hover:bg-blue-700"
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
