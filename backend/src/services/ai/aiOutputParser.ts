import { z } from 'zod';
import type { TicketPriority } from '../../types/domain.js';
import { AppError } from '../../utils/errors.js';

export type OfficialCategoryLabel = 'Bug' | "Demande d'information" | 'Facturation';

export interface ParsedClassificationOutput {
  categorie: OfficialCategoryLabel;
  priorite: TicketPriority;
}

const MAX_DRAFT_LENGTH = 10000;

const THINK_BLOCK_PATTERN = /<think>[\s\S]*?<\/think>/gi;
const MARKDOWN_JSON_FENCE_PATTERN = /```(?:json)?\s*([\s\S]*?)\s*```/i;

const classificationPayloadSchema = z.object({
  categorie: z.enum(['Bug', "Demande d'information", 'Facturation']),
  priorite: z.enum(['FAIBLE', 'MOYEN', 'CRITIQUE']),
});

function createInvalidOutputError(message: string): AppError {
  return new AppError(503, 'AI_INVALID_OUTPUT', message);
}

function stripReasoningBlocks(rawText: string): string {
  return rawText.replace(THINK_BLOCK_PATTERN, '').trim();
}

function extractJsonCandidate(cleanedText: string): string {
  const fencedMatch = MARKDOWN_JSON_FENCE_PATTERN.exec(cleanedText);
  if (fencedMatch && fencedMatch[1]) {
    return fencedMatch[1].trim();
  }

  const firstBraceIndex = cleanedText.indexOf('{');
  const lastBraceIndex = cleanedText.lastIndexOf('}');
  if (firstBraceIndex !== -1 && lastBraceIndex > firstBraceIndex) {
    return cleanedText.slice(firstBraceIndex, lastBraceIndex + 1).trim();
  }

  return cleanedText;
}

/**
 * Parses and strictly validates the AI classification JSON payload.
 * Rejects the entire output on any malformed JSON or out-of-domain label (ES-011, RG-006).
 */
export function parseClassificationOutput(rawText: string): ParsedClassificationOutput {
  const cleanedText = stripReasoningBlocks(rawText);
  if (cleanedText.length === 0) {
    throw createInvalidOutputError("La réponse du service IA est vide.");
  }

  const jsonCandidate = extractJsonCandidate(cleanedText);

  let decoded: unknown;
  try {
    decoded = JSON.parse(jsonCandidate);
  } catch {
    throw createInvalidOutputError(
      'La réponse de classification IA ne contient pas un JSON valide.'
    );
  }

  if (typeof decoded !== 'object' || decoded === null || Array.isArray(decoded)) {
    throw createInvalidOutputError(
      'La réponse de classification IA a une structure invalide.'
    );
  }

  const record = decoded as Record<string, unknown>;
  const rawCategory = record.categorie;
  const normalizedCategory =
    typeof rawCategory === 'string'
      ? rawCategory.trim().replace(/\u2019/g, "'")
      : rawCategory;

  const normalizedPriority =
    typeof record.priorite === 'string' ? record.priorite.trim() : record.priorite;

  const parsed = classificationPayloadSchema.safeParse({
    categorie: normalizedCategory,
    priorite: normalizedPriority,
  });

  if (!parsed.success) {
    throw createInvalidOutputError(
      'La réponse de classification IA contient une catégorie ou une priorité hors référentiel.'
    );
  }

  return parsed.data;
}

export function parseDraftOutput(rawText: string): string {
  const cleanedText = stripReasoningBlocks(rawText);
  if (cleanedText.length === 0) {
    throw createInvalidOutputError("L'ébauche générée par l'IA est vide.");
  }
  if (cleanedText.length > MAX_DRAFT_LENGTH) {
    throw createInvalidOutputError(
      "L'ébauche générée par l'IA dépasse la longueur maximale autorisée."
    );
  }
  return cleanedText;
}
