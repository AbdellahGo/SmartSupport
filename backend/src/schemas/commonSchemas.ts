import { z } from 'zod';

export const MAX_POSTGRES_INT4 = 2147483647;

export function trimmedRequiredString(maxLength: number, fieldLabel: string) {
  return z
    .string({ required_error: `Le champ ${fieldLabel} est obligatoire.` })
    .transform((value) => value.trim())
    .refine((value) => value.length > 0, {
      message: `Le champ ${fieldLabel} ne peut pas être vide.`,
    })
    .refine((value) => value.length <= maxLength, {
      message: `Le champ ${fieldLabel} ne peut pas dépasser ${maxLength} caractères.`,
    });
}

export function trimmedOptionalNullableString(maxLength: number, fieldLabel: string) {
  return z
    .string()
    .transform((value) => value.trim())
    .refine((value) => value.length <= maxLength, {
      message: `Le champ ${fieldLabel} ne peut pas dépasser ${maxLength} caractères.`,
    })
    .transform((value) => (value.length === 0 ? null : value))
    .nullable()
    .optional()
    .transform((value) => value ?? null);
}

export const positiveIntSchema = z
  .number({
    required_error: 'Un identifiant entier positif est requis.',
    invalid_type_error: 'Un identifiant entier positif est requis.',
  })
  .int('La valeur doit être un entier.')
  .positive('La valeur doit être strictement positive.')
  .max(MAX_POSTGRES_INT4, 'La valeur dépasse la limite autorisée.');

export const positiveIntIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, 'Identifiant invalide.')
    .transform((value) => Number(value))
    .refine((value) => Number.isSafeInteger(value) && value > 0 && value <= MAX_POSTGRES_INT4, {
      message: 'Identifiant invalide.',
    }),
});

export const booleanQueryParamSchema = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true');
