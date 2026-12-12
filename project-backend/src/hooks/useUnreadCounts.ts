'use client';

import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase-browser';
import {
  subscribeToUnreadChanges,
  toUnreadCounts,
  type UnreadCounts,
} from './unread-counts';

export function useUnreadCounts(userId: string | null | undefined, channelName: string) {
  const [unreadCounts, setUnreadCounts] = useState<UnreadCounts>({});

  useEffect(() => {
    if (!userId) return;

    let active = true;

    const fetchUnread = async () => {
      const { data, error } = await supabaseBrowser.rpc('get_unread_stats', {
        current_user_id: userId,
      });
      if (active && data && !error) setUnreadCounts(toUnreadCounts(data));
    };

    fetchUnread();

    const interval = setInterval(fetchUnread, 15000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') fetchUnread();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    window.addEventListener('refresh-unread-stats', fetchUnread);

    const unsubscribe = subscribeToUnreadChanges(supabaseBrowser, channelName, fetchUnread);

    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('refresh-unread-stats', fetchUnread);
      unsubscribe();
    };
  }, [userId, channelName]);

  return unreadCounts;
}
