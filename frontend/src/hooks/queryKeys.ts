import type { ListTicketsParams } from '../types/api';

export const queryKeys = {
  tickets: {
    all: ['tickets'] as const,
    lists: () => ['tickets', 'list'] as const,
    list: (params: ListTicketsParams) => ['tickets', 'list', params] as const,
    detail: (ticketId: number) => ['tickets', 'detail', ticketId] as const,
    messages: (ticketId: number) => ['tickets', 'messages', ticketId] as const,
    stats: () => ['tickets', 'stats'] as const,
  },
  products: {
    all: ['products'] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
};
