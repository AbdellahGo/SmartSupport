import { apiRequest } from './apiClient';
import type {
  ApiSuccessResponse,
  CreateMessagePayload,
  MessageRecord,
} from '../types/api';

export async function listTicketMessages(
  ticketId: number
): Promise<MessageRecord[]> {
  const response = await apiRequest<ApiSuccessResponse<MessageRecord[]>>(
    `/api/tickets/${ticketId}/messages`
  );
  return response.data;
}

export async function createTicketMessage(
  ticketId: number,
  payload: CreateMessagePayload
): Promise<MessageRecord> {
  const response = await apiRequest<ApiSuccessResponse<MessageRecord>>(
    `/api/tickets/${ticketId}/messages`,
    {
      method: 'POST',
      body: payload,
    }
  );
  return response.data;
}
