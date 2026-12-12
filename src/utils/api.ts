import { ParseExpenseResponse } from '../types';
import { normalizeParsedResponse } from './finance';

export interface ParseExpenseRequest {
  audioBase64?: string;
  mimeType?: string;
  text?: string;
  tripName: string;
  budgetLimit: number;
  currentSpent: number;
}

export async function parseExpenseWithGemini(
  payload: ParseExpenseRequest,
): Promise<ParseExpenseResponse> {
  const response = await fetch('/api/parse-expense', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const msg =
      typeof data?.error === 'string' && data.error.trim().length > 0
        ? data.error
        : 'Gagal menghubungi server SakuJalan.';
    throw new Error(msg);
  }

  return normalizeParsedResponse(data);
}
