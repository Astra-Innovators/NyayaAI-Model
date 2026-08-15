# NyayaAI authentication and multilingual flow

Flow: Register -> Login -> Choose Language -> Dashboard -> Upload -> Analyse Document.

Authentication in this prototype is browser-local (localStorage) so no API key is exposed in Settings.
For production, replace AuthContext with a real backend/Supabase auth.

Gemini key stays in `.env` beside `package.json`:
VITE_GEMINI_API_KEY=...
VITE_GEMINI_MODEL=gemini-3-flash-preview

Run:
npm install
npm run dev

The PDF download uses html2pdf.js so the visible report, including browser-rendered Indic text, is captured into a PDF.
