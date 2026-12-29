import { apiRequest } from './apiClient';
import type {
  AiDraftResponse,
  ApiSuccessResponse,
  TicketRecord,
} from '../types/api';

// Both AI endpoints take no request body; apiClient omits Content-Type accordingly.
export async function retryTicketClassification(
  ticketId: number
): Promise<TicketRecord> {
  const response = await apiRequest<ApiSuccessResponse<TicketRecord>>(
    `/api/tickets/${ticketId}/ai/classify`,
    {
      method: 'POST',
    }
  );
  return response.data;
}

export async function generateTicketAiDraft(
  ticketId: number
): Promise<AiDraftResponse> {
  const response = await apiRequest<ApiSuccessResponse<AiDraftResponse>>(
    `/api/tickets/${ticketId}/ai/draft`,
    {
      method: 'POST',
    }
  );
  return response.data;
}
