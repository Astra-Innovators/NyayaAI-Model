# NyayaAI — Phase 2 Gemini Setup

## 1. Install dependencies

From the project folder:

```bash
npm install
```

## 2. Create the environment file

Copy `.env.example` to `.env` and add your Gemini API key:

```env
VITE_GEMINI_API_KEY=YOUR_KEY_HERE
VITE_GEMINI_MODEL=gemini-3-flash-preview
```

Do not commit `.env` or your real API key to GitHub.

## 3. Run

```bash
npm run dev
```

Open the local URL shown by Vite.

## 4. Test flow

1. On first launch, select a language.
2. Go to Upload.
3. Upload a legal PDF, JPG, PNG or WEBP.
4. Click **Analyze with Gemini**.
5. Wait for the structured analysis.
6. Check the Dashboard and Report pages.
7. Use the navbar language selector to change the preferred language for the next analysis.

## What Phase 2 currently does

- Sends the selected document directly to Gemini for prototype testing.
- Requests structured JSON rather than free-form output.
- Returns document type, legal-document validation, risk score, risk level, summary, clauses, fraud indicators, suggestions and disclaimer.
- Forces the AI output language to match the selected NyayaAI language.
- Handles common API errors such as missing key, authentication failure and rate limiting.

## Important security note

This Phase 2 prototype calls Gemini from the browser because it is intended for local/hackathon testing. A browser-exposed `VITE_*` key can be inspected by users. Before public production deployment, move the Gemini request to a server-side API or serverless function and keep the key there.
