export type Clause = {
  name: string;
  severity: 'high' | 'medium' | 'low';
  detail: string;
};

export type ChatTurn = {
  question: string;
  answer: string;
};

export const mockAnalysis = {
  riskScore: 72,
  riskLevel: 'High Risk' as const,
  summary:
    'This agreement requires a monthly payment of ₹15,000, includes a 30-day notice period, and contains a penalty for early termination.',
  clauses: [
    { name: 'Payment', severity: 'medium', detail: 'Monthly payment of ₹15,000 due on the 1st of each month.' },
    { name: 'Termination', severity: 'high', detail: '30-day written notice required to terminate the agreement.' },
    { name: 'Penalty', severity: 'high', detail: 'Early termination incurs a financial penalty equal to one month\'s payment.' },
    { name: 'Confidentiality', severity: 'low', detail: 'Both parties agree to keep terms confidential for 2 years.' },
  ] as Clause[],
  suggestions: [
    'Review the early termination penalty.',
    'Request clarification on maintenance charges.',
    'Ensure the notice period is acceptable for your situation.',
  ],
};

export const chatResponses: { match: RegExp; answer: string }[] = [
  {
    match: /notice\s*period/i,
    answer: 'The agreement specifies a 30-day notice period.',
  },
  {
    match: /penalty/i,
    answer: 'Yes. Early termination may result in a financial penalty.',
  },
  {
    match: /monthly\s*payment|payment/i,
    answer: 'The monthly payment is ₹15,000.',
  },
];

export const defaultChatAnswer =
  'Based on the uploaded document, I could not find a clear answer.';
