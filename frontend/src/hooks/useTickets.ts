import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  closeTicket,
  createTicket,
  getTicketById,
  getTicketStats,
  listTickets,
  updateTicketAssignment,
  updateTicketClassification,
} from '../api/ticketsApi';
import type {
  ClientTicketStats,
  CreateTicketPayload,
  ListTicketsParams,
  TechnicianTicketStats,
  UpdateAssignmentPayload,
  UpdateClassificationPayload,
} from '../types/api';
import { queryKeys } from './queryKeys';

export function useTickets(params: ListTicketsParams = {}) {
  return useQuery({
    queryKey: queryKeys.tickets.list(params),
    queryFn: () => listTickets(params),
  });
}

export function useTicketDetail(ticketId: number | null) {
  return useQuery({
    queryKey: queryKeys.tickets.detail(ticketId ?? -1),
    queryFn: () => getTicketById(ticketId as number),
    enabled: ticketId !== null && Number.isSafeInteger(ticketId) && ticketId > 0,
  });
}

export function useTicketStats<
  TStats = ClientTicketStats | TechnicianTicketStats,
>() {
  return useQuery({
    queryKey: queryKeys.tickets.stats(),
    queryFn: () => getTicketStats<TStats>(),
  });
}

export function useCreateTicketMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTicketPayload) => createTicket(payload),
    onSuccess: (createdTicket) => {
      queryClient.setQueryData(
        queryKeys.tickets.detail(createdTicket.id_ticket),
        createdTicket
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.stats() });
    },
  });
}

export function useUpdateAssignmentMutation(ticketId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateAssignmentPayload) =>
      updateTicketAssignment(ticketId, payload),
    onSuccess: (updatedTicket) => {
      queryClient.setQueryData(
        queryKeys.tickets.detail(updatedTicket.id_ticket),
        updatedTicket
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tickets.detail(ticketId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tickets.messages(ticketId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.stats() });
    },
  });
}

export function useCloseTicketMutation(ticketId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => closeTicket(ticketId),
    onSuccess: (updatedTicket) => {
      queryClient.setQueryData(
        queryKeys.tickets.detail(updatedTicket.id_ticket),
        updatedTicket
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tickets.detail(ticketId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tickets.messages(ticketId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets.stats() });
    },
  });
}

export function useUpdateClassificationMutation(ticketId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateClassificationPayload) =>
      updateTicketClassification(ticketId, payload),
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
