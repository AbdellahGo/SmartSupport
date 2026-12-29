import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTicketMessage, listTicketMessages } from '../api/messagesApi';
import type { CreateMessagePayload } from '../types/api';
import { queryKeys } from './queryKeys';

export function useTicketMessages(ticketId: number | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.tickets.messages(ticketId ?? -1),
    queryFn: () => listTicketMessages(ticketId as number),
    enabled:
      enabled &&
      ticketId !== null &&
      Number.isSafeInteger(ticketId) &&
      ticketId > 0,
  });
}

export function useCreateMessageMutation(ticketId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMessagePayload) =>
      createTicketMessage(ticketId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tickets.messages(ticketId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tickets.detail(ticketId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.stats() });
    },
  });
}
