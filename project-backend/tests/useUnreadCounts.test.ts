import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  subscribeToUnreadChanges,
  toUnreadCounts,
} from '../src/hooks/unread-counts.ts';

test('maps RPC rows to numeric unread counts', () => {
  assert.deepEqual(
    toUnreadCounts([
      { ticket_id: '7', unread_count: '2' },
      { ticket_id: 9, unread_count: 1 },
    ]),
    { 7: 2, 9: 1 }
  );
  assert.deepEqual(toUnreadCounts(null), {});
});

test('subscribes to comment/ticket_read changes and removes the channel on cleanup', () => {
  const subscribed: Array<{ event: string; table: string; callback: () => void }> = [];
  let channelName = '';
  let removed: unknown = null;
  let updates = 0;

  const channel = {
    on(
      event: 'postgres_changes',
      filter: { event: string; schema: string; table: string },
      callback: () => void
    ) {
      subscribed.push({ event: filter.event, table: filter.table, callback });
      return channel;
    },
    subscribe() {
      return channel;
    },
  };

  const client = {
    channel(name: string) {
      channelName = name;
      return channel;
    },
    removeChannel(value: unknown) {
      removed = value;
      return Promise.resolve('ok');
    },
  };

  const cleanup = subscribeToUnreadChanges(
    client as Parameters<typeof subscribeToUnreadChanges>[0],
    'admin-unread-watch',
    () => {
      updates += 1;
    }
  );

  assert.equal(channelName, 'admin-unread-watch');
  assert.deepEqual(
    subscribed.map((entry) => [entry.event, entry.table]),
    [
      ['INSERT', 'comments'],
      ['*', 'ticket_reads'],
    ]
  );

  subscribed[0].callback();
  assert.equal(updates, 1);

  cleanup();
  assert.equal(removed, channel);
});

test('ticket tables keep their distinct unread channel names', () => {
  const tables: Array<[string, string]> = [
    ['../src/components/AdminTicketTable.tsx', 'admin-unread-watch'],
    ['../src/components/AssigneeTicketTable.tsx', 'assignee-unread-watch'],
    ['../src/components/PersonalTicketTable.tsx', 'personal-unread-watch'],
  ];

  for (const [path, channelName] of tables) {
    const source = readFileSync(new URL(path, import.meta.url), 'utf8');
    assert.match(source, new RegExp(`useUnreadCounts\\(\\s*userId,\\s*'${channelName}'\\s*\\)`));
  }
});
