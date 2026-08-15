# NyayaAI Gemini setup

1. Create a `.env` file in the same folder as `package.json`.
2. Add:

```env
VITE_GEMINI_API_KEY=YOUR_REAL_GEMINI_API_KEY
VITE_GEMINI_MODEL=gemini-3-flash-preview
```

3. Do **not** put `models/` before the model name. The app normalizes it if it is accidentally supplied.
4. Restart Vite after changing `.env`:

```bash
npm install
npm run dev
```

The app uses the Gemini Interactions API first and falls back to the current `generateContent` endpoint when Interactions is unavailable for the project. The API key is never collected or stored in the app Settings screen.

For production deployment, move the Gemini call to a server/serverless function so the API key is not exposed to the browser.
