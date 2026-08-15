import { FormEvent, useState } from 'react';
import { ArrowRight, Eye, EyeOff, LogIn, Scale, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Login({ onRegister, onSuccess }: { onRegister: () => void; onSuccess: () => void }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => { e.preventDefault(); setError(''); setBusy(true); try { await login(email, password); onSuccess(); } catch (err) { setError(err instanceof Error ? err.message : 'Unable to login.'); } finally { setBusy(false); } };
  return <div className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-8 sm:px-6">
    <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-600/30 blur-3xl"/><div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl"/>
    <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center overflow-hidden rounded-[2rem] border border-white/10 bg-white shadow-2xl lg:grid-cols-2">
      <div className="hidden h-full min-h-[650px] flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-10 text-white lg:flex">
        <div><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur"><Scale className="h-6 w-6"/></div><div><div className="text-xl font-extrabold">NyayaAI</div><div className="text-xs text-blue-100">YN INNOVATORS</div></div></div>
        <div className="mt-24 max-w-md"><p className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-blue-100">Understand Before You Sign.</p><h2 className="text-5xl font-black leading-tight">Know what your document really means.</h2><p className="mt-6 text-lg leading-8 text-blue-50">AI-assisted legal document understanding, risk detection and simple explanations in your language.</p></div></div>
        <div className="flex items-center gap-3 text-sm text-blue-50"><ShieldCheck className="h-5 w-5"/> Your documents are analysed with privacy in mind.</div>
      </div>
      <div className="p-7 sm:p-10 lg:p-14">
        <div className="mb-8 lg:hidden"><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white"><Scale className="h-6 w-6"/></div><div><div className="text-xl font-extrabold text-slate-900">NyayaAI</div><div className="text-xs font-semibold text-blue-600">YN INNOVATORS</div></div></div></div>
        <p className="text-sm font-semibold text-blue-600">Welcome back</p><h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Sign in to NyayaAI</h1><p className="mt-3 text-sm leading-6 text-slate-500">Continue to your legal document workspace.</p>
        <form onSubmit={submit} className="mt-8 space-y-5"><label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Email address</span><input value={email} onChange={e=>setEmail(e.target.value)} type="email" required autoComplete="email" placeholder="you@example.com" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"/></label><label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Password</span><div className="relative"><input value={password} onChange={e=>setPassword(e.target.value)} type={showPassword?'text':'password'} required autoComplete="current-password" placeholder="Enter your password" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-12 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-100">{showPassword?<EyeOff className="h-5 w-5"/>:<Eye className="h-5 w-5"/>}</button></div></label>{error&&<div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}<button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 py-3.5 font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:opacity-50"><LogIn className="h-5 w-5"/>{busy?'Signing in…':'Login'}<ArrowRight className="h-4 w-4"/></button></form>
        <p className="mt-7 text-center text-sm text-slate-500">Don't have an account? <button onClick={onRegister} className="font-bold text-blue-600 hover:text-blue-700">Create one</button></p>
      </div>
    </div>
  </div>;
}
