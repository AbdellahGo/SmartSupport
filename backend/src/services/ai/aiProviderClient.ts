import type { AiProviderName, AppConfig } from '../../config/env.js';
import { AppError } from '../../utils/errors.js';
import {
  parseClassificationOutput,
  parseDraftOutput,
  type ParsedClassificationOutput,
} from './aiOutputParser.js';
import {
  CLASSIFICATION_SYSTEM_PROMPT,
  DRAFT_SYSTEM_PROMPT,
  buildClassificationUserPrompt,
  buildDraftUserPrompt,
  type AiMessageContext,
  type AiTicketContext,
} from './aiPrompts.js';
import { sanitizeTextForAi } from './piiFilter.js';

export interface AiProviderClient {
  readonly providerName: AiProviderName;
  classifyTicket(context: AiTicketContext): Promise<ParsedClassificationOutput>;
  generateDraft(
    context: AiTicketContext,
    messages: AiMessageContext[]
  ): Promise<string>;
}

interface OpenAiChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
}

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

function isPlaceholderOrMissing(value: string | undefined): boolean {
  if (!value) {
    return true;
  }
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.startsWith('CHANGE_ME_');
}

function isTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  return error.name === 'AbortError' || error.name === 'TimeoutError';
}

function mapHttpErrorToAppError(statusCode: number, providerLabel: string): AppError {
  if (statusCode === 429) {
    return new AppError(
      429,
      'AI_QUOTA_EXCEEDED',
      `Le quota du service IA (${providerLabel}) est temporairement dépassé. Vous pouvez poursuivre manuellement.`
    );
  }
  return new AppError(
    503,
    'AI_UNAVAILABLE',
    `Le service IA (${providerLabel}) est temporairement indisponible. Vous pouvez poursuivre manuellement.`
  );
}

async function performJsonPost<ResponseBody>(
  fetchImpl: typeof fetch,
  url: string,
  headers: Record<string, string>,
  payload: unknown,
  timeoutMs: number,
  providerLabel: string
): Promise<ResponseBody> {
  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (isTimeoutError(error)) {
      throw new AppError(
        504,
        'AI_TIMEOUT',
        `Le service IA (${providerLabel}) n'a pas répondu dans le délai imparti. Vous pouvez poursuivre manuellement.`
      );
    }
    throw new AppError(
      503,
      'AI_UNAVAILABLE',
      `Impossible de joindre le service IA (${providerLabel}). Vous pouvez poursuivre manuellement.`
    );
  }

  if (!response.ok) {
    throw mapHttpErrorToAppError(response.status, providerLabel);
  }

  try {
    return (await response.json()) as ResponseBody;
  } catch {
    throw new AppError(
      503,
      'AI_INVALID_OUTPUT',
      `La réponse du service IA (${providerLabel}) n'est pas exploitable.`
    );
  }
}

function createMockAiProviderClient(): AiProviderClient {
  return {
    providerName: 'mock',

    async classifyTicket(context: AiTicketContext): Promise<ParsedClassificationOutput> {
      const normalized = sanitizeTextForAi(`${context.titre} ${context.description}`).toLowerCase();

      const isBilling = /(factur|tva|avoir|paiement|abonnement|devis|prix)/.test(normalized);
      const isBug =
        /(erreur|bug|crash|500|panne|bloqu|rejet|déconnexion|deconnexion|vpn|tunnel|timeout)/.test(
          normalized
        );
      const isCritical = /(500|critique|bloquant|production|coupure|vpn|tunnel|panne totale)/.test(
        normalized
      );
      const isLow = /(logo|documentation|question|évolution|evolution|guide|personnalisation)/.test(
        normalized
      );

      if (isBilling && !isBug) {
        return {
          categorie: 'Facturation',
          priorite: isCritical ? 'CRITIQUE' : 'MOYEN',
        };
      }

      if (isBug) {
        return {
          categorie: 'Bug',
          priorite: isCritical ? 'CRITIQUE' : 'MOYEN',
        };
      }

      return {
        categorie: "Demande d'information",
        priorite: isLow ? 'FAIBLE' : 'MOYEN',
      };
    },

    async generateDraft(
      context: AiTicketContext,
      messages: AiMessageContext[]
    ): Promise<string> {
      const safeTitle = sanitizeTextForAi(context.titre);
      const safeProduct = sanitizeTextForAi(
        context.produitVersion
          ? `${context.produitNom} ${context.produitVersion}`
          : context.produitNom
      );
      const lastClientMessage = [...messages]
        .reverse()
        .find((message) => message.role === 'CLIENT');

      const lines = [
        'Bonjour,',
        '',
        `Nous avons bien pris connaissance de votre demande « ${safeTitle} » concernant ${safeProduct}.`,
      ];

      if (lastClientMessage) {
        lines.push(
          '',
          `Merci pour vos précisions complémentaires (« ${sanitizeTextForAi(lastClientMessage.contenu).slice(0, 140)} »).`
        );
      }

      lines.push(
        '',
        "Nos équipes analysent actuellement ce point. Pouvez-vous nous confirmer si le comportement est reproductible et nous indiquer l'heure exacte de sa dernière occurrence ?",
        '',
        'Cordialement,',
        "L'équipe Support TechSolutions France"
      );

      return parseDraftOutput(lines.join('\n'));
    },
  };
}

function createOpenAiCompatibleClient(options: {
  providerName: 'local' | 'openrouter';
  baseUrl: string;
  model: string;
  apiKey?: string;
  timeoutMs: number;
  fetchImpl: typeof fetch;
}): AiProviderClient {
  const endpointUrl = `${options.baseUrl}/chat/completions`;
  // Local Magnitude does not require an API key, so no Authorization header is sent for it.
  const authHeaders: Record<string, string> = options.apiKey
    ? { Authorization: `Bearer ${options.apiKey}` }
    : {};

  async function callChatCompletion(
    systemPrompt: string,
    userPrompt: string
  ): Promise<string> {
    if (isPlaceholderOrMissing(options.model)) {
      throw new AppError(
        503,
        'AI_UNAVAILABLE',
        `Le modèle IA (${options.providerName}) n'est pas configuré.`
      );
    }

    if (options.providerName === 'openrouter' && isPlaceholderOrMissing(options.apiKey)) {
      throw new AppError(
        503,
        'AI_UNAVAILABLE',
        "La clé API OpenRouter n'est pas configurée."
      );
    }

    const body = await performJsonPost<OpenAiChatCompletionResponse>(
      options.fetchImpl,
      endpointUrl,
      authHeaders,
      {
        model: options.model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      },
      options.timeoutMs,
      options.providerName
    );

    const content = body.choices?.[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new AppError(
        503,
        'AI_INVALID_OUTPUT',
        `La réponse du service IA (${options.providerName}) est incomplète.`
      );
    }
    return content;
  }

  return {
    providerName: options.providerName,

    async classifyTicket(context: AiTicketContext): Promise<ParsedClassificationOutput> {
      const userPrompt = buildClassificationUserPrompt(context);
      const rawText = await callChatCompletion(CLASSIFICATION_SYSTEM_PROMPT, userPrompt);
      return parseClassificationOutput(rawText);
    },

    async generateDraft(
      context: AiTicketContext,
      messages: AiMessageContext[]
    ): Promise<string> {
      const userPrompt = buildDraftUserPrompt(context, messages);
      const rawText = await callChatCompletion(DRAFT_SYSTEM_PROMPT, userPrompt);
      return parseDraftOutput(rawText);
    },
  };
}

function createGoogleAiClient(options: {
  apiKey?: string;
  model?: string;
  timeoutMs: number;
  fetchImpl: typeof fetch;
}): AiProviderClient {
  async function callGemini(systemPrompt: string, userPrompt: string): Promise<string> {
    if (isPlaceholderOrMissing(options.apiKey) || isPlaceholderOrMissing(options.model)) {
      throw new AppError(
        503,
        'AI_UNAVAILABLE',
        'Le service IA (google) nécessite GOOGLE_AI_API_KEY et GOOGLE_AI_MODEL.'
      );
    }

    const modelId = encodeURIComponent(options.model!.trim());
    const endpointUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent`;

    const body = await performJsonPost<GeminiGenerateContentResponse>(
      options.fetchImpl,
      endpointUrl,
      { 'x-goog-api-key': options.apiKey!.trim() },
      {
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
        },
      },
      options.timeoutMs,
      'google'
    );

    const text = body.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? '')
      .join('')
      .trim();

    if (!text) {
      throw new AppError(
        503,
        'AI_INVALID_OUTPUT',
        'La réponse du service IA (google) est incomplète.'
      );
    }
    return text;
  }

  return {
    providerName: 'google',

    async classifyTicket(context: AiTicketContext): Promise<ParsedClassificationOutput> {
      const userPrompt = buildClassificationUserPrompt(context);
      const rawText = await callGemini(CLASSIFICATION_SYSTEM_PROMPT, userPrompt);
      return parseClassificationOutput(rawText);
    },

    async generateDraft(
      context: AiTicketContext,
      messages: AiMessageContext[]
    ): Promise<string> {
      const userPrompt = buildDraftUserPrompt(context, messages);
      const rawText = await callGemini(DRAFT_SYSTEM_PROMPT, userPrompt);
      return parseDraftOutput(rawText);
    },
  };
}

/**
 * Selects the single configured AI provider strictly manually without fallback or automatic retry (DEC-007).
 */
export function createAiProviderClient(
  config: AppConfig,
  fetchImpl: typeof fetch = fetch
): AiProviderClient {
  if (config.ai.provider === 'mock') {
    return createMockAiProviderClient();
  }

  if (config.ai.provider === 'local') {
    return createOpenAiCompatibleClient({
      providerName: 'local',
      baseUrl: config.ai.local.baseUrl,
      model: config.ai.local.model,
      timeoutMs: config.ai.timeoutMs,
      fetchImpl,
    });
  }

  if (config.ai.provider === 'openrouter') {
    return createOpenAiCompatibleClient({
      providerName: 'openrouter',
      baseUrl: config.ai.openrouter.baseUrl,
      model: config.ai.openrouter.model ?? '',
      apiKey: config.ai.openrouter.apiKey,
      timeoutMs: config.ai.timeoutMs,
      fetchImpl,
    });
  }

  return createGoogleAiClient({
    apiKey: config.ai.google.apiKey,
    model: config.ai.google.model,
    timeoutMs: config.ai.timeoutMs,
    fetchImpl,
  });
}
