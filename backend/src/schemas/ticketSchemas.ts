import { z } from 'zod';
import {
  MAX_POSTGRES_INT4,
  booleanQueryParamSchema,
  positiveIntSchema,
  trimmedRequiredString,
} from './commonSchemas.js';

export const ticketStatusSchema = z.enum(['OUVERT', 'EN_COURS', 'FERME']);

export const ticketPrioritySchema = z.enum(['FAIBLE', 'MOYEN', 'CRITIQUE']);

export const ticketViewSchema = z.enum([
  'available',
  'assigned',
  'closed',
  'all_authorized',
]);

export const ticketSortSchema = z.enum(['date_creation_desc', 'date_creation_asc']);

// Default Zod strip mode ignores any id_client sent by the client; owner comes from session.
export const createTicketBodySchema = z.object({
  titre: trimmedRequiredString(255, 'titre'),
  description: trimmedRequiredString(10000, 'description'),
  id_produit: positiveIntSchema,
});

export const listTicketsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z
    .string()
    .transform((value) => value.trim())
    .refine((value) => value.length <= 255, {
      message: 'La recherche ne peut pas dépasser 255 caractères.',
    })
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  statut: ticketStatusSchema.optional(),
  id_categorie: z
    .string()
    .regex(/^\d+$/, 'Identifiant de catégorie invalide.')
    .transform((value) => Number(value))
    .refine((value) => Number.isSafeInteger(value) && value > 0 && value <= MAX_POSTGRES_INT4, {
      message: 'Identifiant de catégorie invalide.',
    })
    .optional(),
  unclassified: booleanQueryParamSchema.optional(),
  priorite: ticketPrioritySchema.optional(),
  unrated: booleanQueryParamSchema.optional(),
  view: ticketViewSchema.optional(),
  sort: ticketSortSchema.default('date_creation_desc'),
});

export const updateAssignmentBodySchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('CLAIM'),
  }),
  z.object({
    action: z.literal('RELEASE'),
    confirmed: z.literal(true, {
      errorMap: () => ({
        message: 'Une confirmation explicite est requise pour libérer un ticket.',
      }),
    }),
  }),
]);

export const updateStatusBodySchema = z.object({
  statut: z.literal('FERME', {
    errorMap: () => ({
      message: 'Seule la transition vers le statut FERME est autorisée.',
    }),
  }),
  confirmed: z.literal(true, {
    errorMap: () => ({
      message: 'Une confirmation explicite est requise pour clôturer un ticket.',
    }),
  }),
});

export const updateClassificationBodySchema = z
  .object({
    id_categorie: positiveIntSchema.optional(),
    priorite: ticketPrioritySchema.optional(),
  })
  .refine(
    (data) => data.id_categorie !== undefined || data.priorite !== undefined,
    {
      message: 'Veuillez fournir au moins une catégorie ou une priorité valide.',
    }
  );

export type CreateTicketBody = z.infer<typeof createTicketBodySchema>;
export type ListTicketsQuery = z.infer<typeof listTicketsQuerySchema>;
export type UpdateAssignmentBody = z.infer<typeof updateAssignmentBodySchema>;
export type UpdateStatusBody = z.infer<typeof updateStatusBodySchema>;
export type UpdateClassificationBody = z.infer<typeof updateClassificationBodySchema>;
