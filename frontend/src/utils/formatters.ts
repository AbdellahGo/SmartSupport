import type { MessageRecord, TicketRecord } from '../types/api';

export const MAX_POSTGRES_INT4 = 2147483647;

export function parseTicketId(rawId: string | undefined): number | null {
  if (!rawId || !/^\d+$/.test(rawId)) {
    return null;
  }
  const parsed = Number(rawId);
  if (
    !Number.isSafeInteger(parsed) ||
    parsed <= 0 ||
    parsed > MAX_POSTGRES_INT4
  ) {
    return null;
  }
  return parsed;
}

export function formatTicketClientLabel(ticket: TicketRecord): string {
  const nameParts = [ticket.client_prenom, ticket.client_nom]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part && part.length > 0));
  const fullName = nameParts.join(' ');
  const company = ticket.client_entreprise?.trim() ?? '';

  if (fullName.length > 0 && company.length > 0) {
    return `${fullName} — ${company}`;
  }
  if (company.length > 0) {
    return company;
  }
  if (fullName.length > 0) {
    return fullName;
  }
  return 'Client';
}

export function formatTicketNumber(ticketId: number): string {
  return `#${String(ticketId).padStart(3, '0')}`;
}

export function formatDateTime(isoDate: string | null): string {
  if (!isoDate) {
    return '—';
  }

  const parsedDate = new Date(isoDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return '—';
  }

  const day = String(parsedDate.getDate()).padStart(2, '0');
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
  const year = parsedDate.getFullYear();
  const hours = String(parsedDate.getHours()).padStart(2, '0');
  const minutes = String(parsedDate.getMinutes()).padStart(2, '0');

  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export function formatProductLabel(nom: string, version: string | null): string {
  if (version && version.trim().length > 0) {
    return `${nom} — v${version.trim()}`;
  }
  return `${nom} — Sans version`;
}

export function formatUserDisplayName(user: {
  nom: string | null;
  prenom: string | null;
  nom_entreprise?: string | null;
  email?: string;
}): string {
  const nameParts = [user.prenom, user.nom]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part && part.length > 0));

  if (nameParts.length > 0) {
    return nameParts.join(' ');
  }

  if (user.nom_entreprise && user.nom_entreprise.trim().length > 0) {
    return user.nom_entreprise.trim();
  }

  if (user.email && user.email.trim().length > 0) {
    return user.email.trim();
  }

  return 'Client';
}

export function formatMessageAuthor(message: MessageRecord): string {
  const nameParts = [message.auteur_prenom, message.auteur_nom]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part && part.length > 0));

  if (nameParts.length > 0) {
    return nameParts.join(' ');
  }

  if (message.auteur_entreprise && message.auteur_entreprise.trim().length > 0) {
    return message.auteur_entreprise.trim();
  }

  return message.auteur_role === 'TECHNICIAN' ? 'Technicien' : 'Client';
}

export function formatTechnicianName(ticket: TicketRecord): string | null {
  const nameParts = [ticket.technicien_prenom, ticket.technicien_nom]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part && part.length > 0));

  if (nameParts.length > 0) {
    return nameParts.join(' ');
  }

  return null;
}

// Convert "#005" or "#5" into "5" so the backend exact integer ID search matches the ticket.
export function normalizeTicketSearchQuery(rawSearch: string): string {
  const trimmed = rawSearch.trim();
  const hashNumberMatch = /^#(\d+)$/.exec(trimmed);
  if (hashNumberMatch) {
    return String(Number(hashNumberMatch[1]));
  }
  return trimmed;
}
