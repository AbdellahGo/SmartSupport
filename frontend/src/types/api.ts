export type UserRole = 'CLIENT' | 'TECHNICIAN';

export type TicketStatus = 'OUVERT' | 'EN_COURS' | 'FERME';

export type TicketPriority = 'FAIBLE' | 'MOYEN' | 'CRITIQUE';

export type AiClassificationStatus =
  | 'NON_DEMARRE'
  | 'EN_COURS'
  | 'TERMINE'
  | 'ECHEC'
  | 'INVALIDE';

export type TicketViewFilter = 'available' | 'assigned' | 'closed' | 'all_authorized';

export type TicketSortOption = 'date_creation_desc' | 'date_creation_asc';

export type MessageSource = 'MANUAL' | 'AI_ASSISTED';

export interface PublicUser {
  id_utilisateur: number;
  email: string;
  role: UserRole;
  nom: string | null;
  prenom: string | null;
  nom_entreprise: string | null;
}

export interface AuthSessionData {
  user: PublicUser;
  csrfToken: string;
}

export interface ProductRecord {
  id_produit: number;
  nom: string;
  description: string | null;
  version: string | null;
}

export interface CategoryRecord {
  id_categorie: number;
  libelle: string;
}

export interface TicketRecord {
  id_ticket: number;
  titre: string;
  description: string;
  statut: TicketStatus;
  priorite: TicketPriority | null;
  date_creation: string;
  date_cloture: string | null;
  id_client: number;
  id_technicien: number | null;
  id_produit: number;
  id_categorie: number | null;
  ai_classification_status: AiClassificationStatus;
  ai_classification_version: number;
  ai_classification_started_at: string | null;
  produit_nom: string;
  produit_version: string | null;
  categorie_libelle: string | null;
  client_entreprise: string | null;
  client_nom: string | null;
  client_prenom: string | null;
  technicien_nom: string | null;
  technicien_prenom: string | null;
}

export interface MessageRecord {
  id_message: number;
  id_ticket: number;
  id_auteur: number;
  contenu: string;
  date_envoi: string;
  auteur_role: UserRole;
  auteur_nom: string | null;
  auteur_prenom: string | null;
  auteur_entreprise: string | null;
}

export interface ClientTicketStats {
  total: number;
  ouvert: number;
  en_cours: number;
  ferme: number;
}

export interface TechnicianTicketStats {
  disponibles: number;
  mes_en_cours: number;
  mes_traites: number;
  critiques_a_traiter: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  data: T;
}

export interface ApiPaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
  };
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  nom_entreprise: string;
  nom?: string | null;
  prenom?: string | null;
}

export interface CreateTicketPayload {
  titre: string;
  description: string;
  id_produit: number;
}

export interface ListTicketsParams {
  page?: number;
  limit?: number;
  search?: string;
  statut?: TicketStatus;
  id_categorie?: number;
  unclassified?: boolean;
  priorite?: TicketPriority;
  unrated?: boolean;
  view?: TicketViewFilter;
  sort?: TicketSortOption;
}

export interface CreateMessagePayload {
  contenu: string;
  source?: MessageSource;
  validated?: boolean;
}

export type UpdateAssignmentPayload =
  | { action: 'CLAIM' }
  | { action: 'RELEASE'; confirmed: true };

export interface UpdateStatusPayload {
  statut: 'FERME';
  confirmed: true;
}

export interface UpdateClassificationPayload {
  id_categorie?: number;
  priorite?: TicketPriority;
}

export interface AiDraftResponse {
  draft: string;
  provider: string;
}
