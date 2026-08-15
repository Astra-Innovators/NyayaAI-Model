import type { Clause } from '@/data/mockData';
import type { Language } from '@/context/LanguageContext';

export type LegalAnalysis = {
  riskScore: number;
  riskLevel: string;
  documentType: string;
  isLegalDocument: boolean;
  summary: string;
  clauses: Clause[];
  fraudIndicators: string[];
  suggestions: string[];
  disclaimer: string;
  sourceLanguage?: string;
};

const GENERATE_CONTENT_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/** Gemini is configured only through Vite env variables. Never put the API key in Settings. */
export function getGeminiApiKey() {
  const value = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  return value?.replace(/^['"]|['"]$/g, '') || '';
}

function getModel() {
  const configured = import.meta.env.VITE_GEMINI_MODEL?.trim() || 'gemini-3-flash-preview';
  return configured.replace(/^models\//, '');
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

function extractResponseText(data: any): string {
  // Standard Gemini generateContent response.
  const parts = data?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    const text = parts.map((part: any) => typeof part?.text === 'string' ? part.text : '').join('');
    if (text.trim()) return text.trim();
  }

  // Defensive support for alternate response shapes.
  if (typeof data?.text === 'string' && data.text.trim()) return data.text.trim();
  if (typeof data?.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();

  if (Array.isArray(data?.outputs)) {
    const text = data.outputs.map((item: any) => {
      if (typeof item?.text === 'string') return item.text;
      if (Array.isArray(item?.content)) return item.content.map((x: any) => x?.text || '').join('');
      return '';
    }).join('');
    if (text.trim()) return text.trim();
  }

  return '';
}

async function readApiError(response: Response) {
  try {
    const error = await response.json();
    return error?.error?.message || error?.message || '';
  } catch {
    return '';
  }
}

function extractJson(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start >= 0 && end > start) return candidate.slice(start, end + 1);
  return candidate;
}

function normalizeAnalysis(parsed: Partial<LegalAnalysis>): LegalAnalysis {
  const clauses = Array.isArray(parsed.clauses) ? parsed.clauses : [];
  const isLegal = Boolean(parsed.isLegalDocument);
  let score = Math.max(0, Math.min(100, Number(parsed.riskScore) || 0));
  // Prevent the common "same default score for every file" failure mode.
  // If Gemini supplies evidence but returns a placeholder score (0-5),
  // derive a transparent heuristic from the detected evidence.
  if (isLegal && score <= 5 && clauses.length > 0) {
    const weights: Record<string, number> = { high: 24, medium: 13, low: 5 };
    const evidenceScore = Math.min(
      100,
      clauses.reduce((sum: number, c: any) => sum + (weights[String(c?.severity)] || 5), 0) +
      Math.min(20, (Array.isArray(parsed.fraudIndicators) ? parsed.fraudIndicators.length : 0) * 10),
    );
    score = Math.max(score, evidenceScore);
  }
  return {
    riskScore: score,
    riskLevel: parsed.riskLevel || 'Unknown',
    documentType: parsed.documentType || 'Unknown',
    isLegalDocument: Boolean(parsed.isLegalDocument),
    summary: parsed.summary || 'No summary was returned.',
    clauses: clauses.map((c: any) => ({
      name: String(c?.name || 'Important clause'),
      severity: ['high', 'medium', 'low'].includes(String(c?.severity)) ? c.severity : 'medium',
      detail: String(c?.detail || ''),
    })) as Clause[],
    fraudIndicators: Array.isArray(parsed.fraudIndicators) ? parsed.fraudIndicators.map(String) : [],
    suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.map(String) : [],
    disclaimer: parsed.disclaimer || 'This is an AI-assisted document review, not legal advice.',
  };
}

function buildAnalysisPrompt(language: Language) {
  return `You are NyayaAI, a cautious legal-document analysis assistant.

Analyze the attached document for a consumer-facing prototype.

RULES:
- First determine whether the attachment appears to be a legal or contractual document.
- Do not invent facts, clauses, dates, amounts, names, or laws that are not visible in the document.
- Explain the findings ONLY in ${language.englishName} (${language.nativeName}, code ${language.code}).
- Every human-readable field MUST use the selected language and native script: documentType, riskLevel, summary, clause names, clause details, fraudIndicators, suggestions and disclaimer.
- Do not output English sentences when the selected language is not English.
- Keep legal terminology understandable to a non-lawyer.
- Risk score: 0 = minimal apparent document risk, 100 = very high apparent document risk. This is only a document-risk heuristic, not a legal judgment.
- Identify concrete risky wording where possible.
- Provide practical next steps without pretending to be the user's lawyer.
- If the document is not legal/contractual, set isLegalDocument to false and explain why.
- Return ONLY valid JSON. Do not use markdown or code fences.

Return exactly:
{
  "riskScore": number,
  "riskLevel": "Low Risk" | "Medium Risk" | "High Risk",
  "documentType": string,
  "isLegalDocument": boolean,
  "summary": string,
  "clauses": [{"name": string, "severity": "high" | "medium" | "low", "detail": string}],
  "fraudIndicators": [string],
  "suggestions": [string],
  "disclaimer": string
}`;
}

async function callGenerateContent(contents: unknown, apiKey: string) {
  const model = getModel();
  return fetch(
    `${GENERATE_CONTENT_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    },
  );
}

async function requestGemini(contents: unknown, apiKey: string) {
  const response = await callGenerateContent(contents, apiKey);
  const detail = response.ok ? '' : await readApiError(response);
  return { response, detail };
}


function likelyUsesSelectedScript(text: string, language: Language): boolean {
  if (language.code === 'en') return true;
  const ranges: Record<string, RegExp> = {
    hi: /[\u0900-\u097F]/, mr: /[\u0900-\u097F]/, ta: /[\u0B80-\u0BFF]/,
    te: /[\u0C00-\u0C7F]/, kn: /[\u0C80-\u0CFF]/, gu: /[\u0A80-\u0AFF]/,
    bn: /[\u0980-\u09FF]/, ml: /[\u0D00-\u0D7F]/, pa: /[\u0A00-\u0A7F]/, or: /[\u0B00-\u0B7F]/,
  };
  const sample = text.replace(/[0-9₹$€£%.,:;()[\]{}"'\\/\-]/g, ' ').trim();
  if (!sample) return true;
  const regex = ranges[language.code];
  if (!regex) return true;
  const matches = sample.match(new RegExp(regex.source, 'g'))?.length ?? 0;
  return matches / Math.max(1, sample.replace(/\s/g, '').length) > 0.12;
}

async function translateAnalysisToLanguage(
  analysis: LegalAnalysis,
  language: Language,
  apiKey: string,
): Promise<LegalAnalysis> {
  if (language.code === 'en') return analysis;
  const source = JSON.stringify(analysis);
  const prompt = `You are the final localization layer for NyayaAI.
Translate EVERY human-readable value in this JSON into ${language.englishName} (${language.nativeName}, language code ${language.code}).
Use the native script. Do not leave English sentences in summary, documentType, riskLevel, clause names/details, fraudIndicators, suggestions, or disclaimer.
Preserve the numeric riskScore exactly. Preserve the boolean isLegalDocument exactly.
Return ONLY valid JSON with exactly the same keys and array structure. Do not add commentary.

JSON:
${source}`;
  const response = await callGenerateContent([{ role:'user', parts:[{text:prompt}] }], apiKey);
  if (!response.ok) return analysis;
  const data = await response.json();
  const text = extractResponseText(data);
  if (!text) return analysis;
  try {
    return normalizeAnalysis(JSON.parse(extractJson(text)));
  } catch {
    return analysis;
  }
}

export async function analyzeLegalDocument(file: File, language: Language): Promise<LegalAnalysis> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('Gemini API key is missing. Add VITE_GEMINI_API_KEY to the .env file beside package.json, then restart Vite.');
  }

  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('For Gemini analysis, upload a PDF, JPG, PNG or WEBP document.');
  }

  const base64 = await fileToBase64(file);
  const prompt = buildAnalysisPrompt(language);
  const contents = [{
    role: 'user',
    parts: [
      { text: prompt },
      { inline_data: { mime_type: file.type, data: base64 } },
    ],
  }];

  const { response, detail } = await requestGemini(contents, apiKey);

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error(`Gemini authentication failed. Check VITE_GEMINI_API_KEY. ${detail}`.trim());
    }
    if (response.status === 404) {
      throw new Error(`Gemini model or endpoint not available (404). Current model: ${getModel()}. ${detail}`.trim());
    }
    if (response.status === 429) {
      throw new Error(`Gemini rate limit reached. Please wait and try again. ${detail}`.trim());
    }
    throw new Error(`Gemini request failed (${response.status}). ${detail}`.trim());
  }

  const data = await response.json();
  const text = extractResponseText(data);

  if (!text) {
    const finishReason = data?.candidates?.[0]?.finishReason;
    const blockReason = data?.promptFeedback?.blockReason;
    console.error('NyayaAI Gemini response contained no text:', {
      finishReason,
      blockReason,
      response: data,
    });
    if (blockReason) throw new Error(`Gemini blocked the document request (${blockReason}). Try another document.`);
    throw new Error(`Gemini returned no analysis text${finishReason ? ` (finish reason: ${finishReason})` : ''}. Try the document again.`);
  }

  try {
    const parsed = normalizeAnalysis(JSON.parse(extractJson(text)));
    parsed.sourceLanguage = language.code;
    // Gemini is explicitly instructed to answer in the selected language.
    // If a non-English response still contains mostly English, run one
    // localization pass so the visible report matches the user's choice.
    if (language.code !== 'en' && !likelyUsesSelectedScript(
      [parsed.documentType, parsed.riskLevel, parsed.summary, ...parsed.clauses.map(c => `${c.name} ${c.detail}`), ...parsed.fraudIndicators, ...parsed.suggestions, parsed.disclaimer].join(' '),
      language,
    )) {
      const localized = await translateAnalysisToLanguage(parsed, language, apiKey);
      localized.sourceLanguage = language.code;
      return localized;
    }
    return parsed;
  } catch (error) {
    console.error('NyayaAI could not parse Gemini JSON:', text, error);
    throw new Error('Gemini responded, but the analysis format was invalid. Please try the document again.');
  }
}


export async function localizeExistingAnalysis(analysis: LegalAnalysis, language: Language): Promise<LegalAnalysis> {
  if (analysis.sourceLanguage === language.code || language.code === 'en' && analysis.sourceLanguage === 'en') return analysis;
  const apiKey = getGeminiApiKey();
  if (!apiKey) return analysis;
  try {
    const localized = await translateAnalysisToLanguage(analysis, language, apiKey);
    localized.sourceLanguage = language.code;
    return localized;
  } catch {
    return analysis;
  }
}

export async function askLegalQuestion(
  question: string,
  analysis: LegalAnalysis,
  language: Language,
): Promise<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('Gemini API key is missing. Add VITE_GEMINI_API_KEY to the .env file beside package.json, then restart Vite.');
  }

  const context = JSON.stringify({
    documentType: analysis.documentType,
    isLegalDocument: analysis.isLegalDocument,
    riskScore: analysis.riskScore,
    riskLevel: analysis.riskLevel,
    summary: analysis.summary,
    clauses: analysis.clauses,
    fraudIndicators: analysis.fraudIndicators,
    suggestions: analysis.suggestions,
  });

  const prompt = `You are NyayaAI, a cautious legal-document assistant.
Answer the user's question using ONLY the analysis context below.
Reply in ${language.englishName} (${language.nativeName}).
Keep the answer concise and easy for a non-lawyer to understand.
Do not invent facts or clauses. If the context is insufficient, say so clearly.
Do not claim to be the user's lawyer and do not give definitive legal advice.

ANALYSIS CONTEXT:
${context}

USER QUESTION:
${question}`;

  const contents = [{ role: 'user', parts: [{ text: prompt }] }];
  const response = await callGenerateContent(contents, apiKey);

  if (!response.ok) {
    const detail = await readApiError(response);
    if (response.status === 401 || response.status === 403) {
      throw new Error(`Gemini authentication failed. Check VITE_GEMINI_API_KEY. ${detail}`.trim());
    }
    if (response.status === 404) {
      throw new Error(`Gemini model or endpoint not available (404). Current model: ${getModel()}. ${detail}`.trim());
    }
    throw new Error(`Gemini chat request failed (${response.status}). ${detail}`.trim());
  }

  const data = await response.json();
  const text = extractResponseText(data);
  if (!text) throw new Error('Gemini returned an empty answer. Please try again.');
  return text.trim();
}
