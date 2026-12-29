import { z } from 'zod';
import { trimmedOptionalNullableString, trimmedRequiredString } from './commonSchemas.js';

const normalizedEmailSchema = z
  .string({ required_error: "L'adresse email est obligatoire." })
  .transform((value) => value.trim().toLowerCase())
  .refine((value) => value.length <= 255, {
    message: "L'adresse email ne peut pas dépasser 255 caractères.",
  })
  .refine((value) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value), {
    message: "Le format de l'adresse email est invalide.",
  });

// Default Zod strip mode intentionally ignores any role or telephone field sent by clients.
export const registerBodySchema = z.object({
  email: normalizedEmailSchema,
  password: z
    .string({ required_error: 'Le mot de passe est obligatoire.' })
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
    .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères.'),
  nom_entreprise: trimmedRequiredString(150, 'nom_entreprise'),
  nom: trimmedOptionalNullableString(100, 'nom'),
  prenom: trimmedOptionalNullableString(100, 'prenom'),
});

export const loginBodySchema = z.object({
  email: normalizedEmailSchema,
  password: z
    .string({ required_error: 'Le mot de passe est obligatoire.' })
    .min(1, 'Le mot de passe est obligatoire.')
    .max(128, 'Le mot de passe est invalide.'),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
