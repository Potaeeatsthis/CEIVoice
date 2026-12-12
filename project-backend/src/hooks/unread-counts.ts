import type { SupabaseClient } from '@supabase/supabase-js';

export type UnreadCounts = Record<number, number>;

type UnreadRow = {
  ticket_id: string | number;
  unread_count: string | number;
};

export function toUnreadCounts(data: UnreadRow[] | null | undefined): UnreadCounts {
  const counts: UnreadCounts = {};
  data?.forEach((item) => {
    counts[Number(item.ticket_id)] = Number(item.unread_count);
  });
  return counts;
}

type RealtimeClientLike = Pick<SupabaseClient, 'channel' | 'removeChannel'>;

export function subscribeToUnreadChanges(
  client: RealtimeClientLike,
  channelName: string,
  onChange: () => void
) {
  const channel = client
    .channel(channelName)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comments' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'ticket_reads' }, onChange)
    .subscribe();

  return () => client.removeChannel(channel);
}
