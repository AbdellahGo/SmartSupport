import { z } from 'zod';
import { trimmedRequiredString } from './commonSchemas.js';

export const createMessageBodySchema = z
  .object({
    contenu: trimmedRequiredString(10000, 'contenu'),
    source: z.enum(['MANUAL', 'AI_ASSISTED']).default('MANUAL'),
    validated: z.boolean().optional(),
  })
  .refine(
    (data) => data.source !== 'AI_ASSISTED' || data.validated === true,
    {
      message:
        "Une réponse assistée par IA doit être explicitement validée avant l'envoi.",
    }
  );

export type CreateMessageBody = z.infer<typeof createMessageBodySchema>;
