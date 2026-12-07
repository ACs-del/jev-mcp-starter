/**
 * Minimal zero-dependency TypeScript starter for https://jevmodel.org/v1/systemone
 * Includes Idempotency-Key generation and bounded retry on 429 / 5xx responses.
 */

export type JevQuestion =
  | { type: 'choice'; instructions: string; criteria: Record<string, string> }
  | { type: 'score'; instructions: string; criteria: string[] }
  | { type: 'noul'; instructions: string }
  | { type: 'box'; instructions: string };

export type JevAnswer =
  | { type: 'choice'; value: string; probability: number }
  | { type: 'score'; value: string; score: number; probability: number }
  | { type: 'noul'; value: boolean; probability: number }
  | { type: 'box'; boxes: Array<[number, number, number, number]>; probability?: number };

export interface SystemOneRequest {
  model?: 'jev-latest' | 'jev-preview' | `jev-${string}`;
  state: string | Array<{ type: 'text'; text: string } | { type: 'image'; image: string }>;
  questions: Record<string, JevQuestion>;
}

export interface SystemOneResponse<Q extends Record<string, JevQuestion> = Record<string, JevQuestion>> {
  id?: string;
  model: string;
  answers: { [K in keyof Q]: JevAnswer };
  usage?: { input_tokens?: number; output_tokens?: number };
  tokensRemaining?: number;
}

export async function decideWithJev<Q extends Record<string, JevQuestion>>(
  payload: SystemOneRequest & { questions: Q },
  opts: {
    apiKey?: string;
    endpoint?: string;
    idempotencyKey?: string;
    maxRetries?: number;
    timeoutMs?: number;
  } = {},
): Promise<SystemOneResponse<Q>> {
  const apiKey = opts.apiKey ?? process.env.JEVMODEL_API_KEY;
  if (!apiKey) throw new Error('Missing JEVMODEL_API_KEY');

  const endpoint = opts.endpoint ?? 'https://jevmodel.org/v1/systemone';
  const idempotencyKey = opts.idempotencyKey ?? crypto.randomUUID();
  const maxRetries = opts.maxRetries ?? 2;
  const timeoutMs = opts.timeoutMs ?? 12_000;

  const body = JSON.stringify({ model: payload.model ?? 'jev-latest', state: payload.state, questions: payload.questions });

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body,
      });

      const raw = await res.text();
      const parsed = raw ? (JSON.parse(raw) as Record<string, any>) : {};

      if (res.ok) {
        const remHeader = res.headers.get('X-Tokens-Remaining');
        return {
          ...(parsed as SystemOneResponse<Q>),
          tokensRemaining: remHeader ? Number(remHeader) : undefined,
        };
      }

      if ((res.status === 429 || res.status >= 500) && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 400 * 2 ** attempt));
        continue;
      }
      throw new Error(`Jev API HTTP ${res.status}: ${parsed.message || raw}`);
    } finally {
      clearTimeout(timer);
    }
  }

  throw new Error('Jev API exhausted retries');
}
