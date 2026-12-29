import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  generateTicketAiDraft,
  retryTicketClassification,
} from '../api/aiApi';
import { queryKeys } from './queryKeys';

export function useRetryClassificationMutation(ticketId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => retryTicketClassification(ticketId),
    onSuccess: (updatedTicket) => {
      queryClient.setQueryData(
        queryKeys.tickets.detail(updatedTicket.id_ticket),
        updatedTicket
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tickets.detail(ticketId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.stats() });
    },
  });
}

export function useGenerateAiDraftMutation(ticketId: number) {
  return useMutation({
    mutationFn: () => generateTicketAiDraft(ticketId),
  });
}
