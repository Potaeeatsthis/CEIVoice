import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  RabbitMQConfigError,
  resolveRabbitUrl,
} from '../src/lib/rabbitmq.ts';

const hostedTlsUrl =
  'amqps://user:p%40ss@broker.example.com:5671/vh%2Fprod?heartbeat=30';

test('accepts a valid hosted TLS broker URL', () => {
  assert.equal(
    resolveRabbitUrl({ VERCEL: '1', RABBITMQ_URL: hostedTlsUrl }),
    hostedTlsUrl
  );
});

test('preserves vhost and escaped credentials', () => {
  const parsed = new URL(resolveRabbitUrl({ RABBITMQ_URL: hostedTlsUrl }));

  assert.equal(parsed.protocol, 'amqps:');
  assert.equal(parsed.hostname, 'broker.example.com');
  assert.equal(parsed.username, 'user');
  assert.equal(parsed.password, 'p%40ss');
  assert.equal(parsed.pathname, '/vh%2Fprod');
});

test('rejects unsupported protocols without echoing the URL', () => {
  assert.throws(
    () =>
      resolveRabbitUrl({
        RABBITMQ_URL: 'http://user:supersecret@broker.example.com',
      }),
    (error: unknown) =>
      error instanceof RabbitMQConfigError &&
      !error.message.includes('supersecret') &&
      !error.message.includes('broker.example.com')
  );
});

test('rejects missing, local, and insecure broker URLs on Vercel', () => {
  const cases: Record<string, string | undefined>[] = [
    { VERCEL: '1' },
    { VERCEL: '1', RABBITMQ_HOST: 'rabbitmq' },
    {
      VERCEL: '1',
      RABBITMQ_URL: 'amqps://user:supersecret@localhost:5671',
    },
    {
      VERCEL: '1',
      RABBITMQ_URL: 'amqps://user:supersecret@rabbitmq:5671',
    },
    {
      VERCEL: '1',
      RABBITMQ_URL: 'amqps://user:supersecret@[::1]:5671',
    },
    {
      VERCEL: '1',
      RABBITMQ_URL: 'amqps://user:supersecret@127.0.0.2:5671',
    },
    {
      VERCEL: '1',
      RABBITMQ_URL: 'amqp://user:supersecret@broker.example.com:5672',
    },
  ];

  for (const env of cases) {
    assert.throws(
      () => resolveRabbitUrl(env),
      (error: unknown) =>
        error instanceof RabbitMQConfigError &&
        !error.message.includes('supersecret') &&
        !error.message.includes('broker.example.com') &&
        !error.message.includes('localhost')
    );
  }
});

test('keeps the legacy local Docker fallback when RABBITMQ_URL is absent', () => {
  assert.equal(
    resolveRabbitUrl({
      RABBITMQ_HOST: 'rabbitmq',
      RABBITMQ_USER: 'admin',
      RABBITMQ_PASS: 'admin',
    }),
    'amqp://admin:admin@rabbitmq:5672?heartbeat=60'
  );

  assert.equal(
    resolveRabbitUrl({}),
    'amqp://guest:guest@localhost:5672?heartbeat=60'
  );
});

test('tickets POST resolves broker config before insert or email', () => {
  const route = readFileSync(
    new URL('../src/app/api/tickets/route.ts', import.meta.url),
    'utf8'
  );
  const post = route.slice(route.indexOf('export async function POST'));
  const resolveIndex = post.indexOf('resolveRabbitUrl()');
  const insertIndex = post.indexOf('.insert(');
  const emailIndex = post.indexOf('sendTicketCreatedEmail(');

  assert.ok(resolveIndex >= 0);
  assert.ok(insertIndex >= 0);
  assert.ok(emailIndex >= 0);
  assert.ok(resolveIndex < insertIndex);
  assert.ok(resolveIndex < emailIndex);
});

test('rejects malformed URLs without echoing credentials', () => {
  assert.throws(
    () =>
      resolveRabbitUrl({
        RABBITMQ_URL: 'amqps://user:supersecret@[::1',
      }),
    (error: unknown) =>
      error instanceof RabbitMQConfigError &&
      !error.message.includes('supersecret') &&
      !error.message.includes('::1')
  );
});
