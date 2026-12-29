import { apiRequest } from './apiClient';
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
  ClientTicketStats,
  CreateTicketPayload,
  ListTicketsParams,
  TechnicianTicketStats,
  TicketRecord,
  UpdateAssignmentPayload,
  UpdateClassificationPayload,
} from '../types/api';

function buildTicketsQueryString(params: ListTicketsParams): string {
  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set('page', String(params.page));
  }
  if (params.limit !== undefined) {
    searchParams.set('limit', String(params.limit));
  }
  if (params.search && params.search.trim().length > 0) {
    searchParams.set('search', params.search.trim());
  }
  if (params.statut) {
    searchParams.set('statut', params.statut);
  }
  if (params.id_categorie !== undefined) {
    searchParams.set('id_categorie', String(params.id_categorie));
  }
  if (params.unclassified !== undefined) {
    searchParams.set('unclassified', String(params.unclassified));
  }
  if (params.priorite) {
    searchParams.set('priorite', params.priorite);
  }
  if (params.unrated !== undefined) {
    searchParams.set('unrated', String(params.unrated));
  }
  if (params.view) {
    searchParams.set('view', params.view);
  }
  if (params.sort) {
    searchParams.set('sort', params.sort);
  }

  const queryString = searchParams.toString();
  return queryString.length > 0 ? `?${queryString}` : '';
}

export async function listTickets(
  params: ListTicketsParams = {}
): Promise<ApiPaginatedResponse<TicketRecord>> {
  const queryString = buildTicketsQueryString(params);
  return apiRequest<ApiPaginatedResponse<TicketRecord>>(
    `/api/tickets${queryString}`
  );
}

export async function getTicketStats<
  TStats = ClientTicketStats | TechnicianTicketStats,
>(): Promise<TStats> {
  const response = await apiRequest<ApiSuccessResponse<TStats>>(
    '/api/tickets/stats'
  );
  return response.data;
}

export async function getTicketById(ticketId: number): Promise<TicketRecord> {
  const response = await apiRequest<ApiSuccessResponse<TicketRecord>>(
    `/api/tickets/${ticketId}`
  );
  return response.data;
}

export async function createTicket(
  payload: CreateTicketPayload
): Promise<TicketRecord> {
  const response = await apiRequest<ApiSuccessResponse<TicketRecord>>(
    '/api/tickets',
    {
      method: 'POST',
      body: payload,
    }
  );
  return response.data;
}

export async function updateTicketAssignment(
  ticketId: number,
  payload: UpdateAssignmentPayload
): Promise<TicketRecord> {
  const response = await apiRequest<ApiSuccessResponse<TicketRecord>>(
    `/api/tickets/${ticketId}/assignment`,
    {
      method: 'PATCH',
      body: payload,
    }
  );
  return response.data;
}

export async function closeTicket(ticketId: number): Promise<TicketRecord> {
  const response = await apiRequest<ApiSuccessResponse<TicketRecord>>(
    `/api/tickets/${ticketId}/status`,
    {
      method: 'PATCH',
      body: {
        statut: 'FERME',
        confirmed: true,
      },
    }
  );
  return response.data;
}

export async function updateTicketClassification(
  ticketId: number,
  payload: UpdateClassificationPayload
): Promise<TicketRecord> {
  const response = await apiRequest<ApiSuccessResponse<TicketRecord>>(
    `/api/tickets/${ticketId}/classification`,
    {
      method: 'PATCH',
      body: payload,
    }
  );
  return response.data;
}
