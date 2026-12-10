// src/lib/rabbitmq.ts
import amqp from 'amqplib';

const SUPPORTED_PROTOCOLS = new Set(['amqp:', 'amqps:']);
// Hosts that only make sense inside local/Docker deployments.
const LOCAL_RABBITMQ_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'rabbitmq',
  'ceivoice-mq',
  'host.docker.internal',
]);

export class RabbitMQConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RabbitMQConfigError';
  }
}

function normalizeHostname(hostname: string): string {
  return hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '').toLowerCase();
}

function isLocalRabbitHost(hostname: string): boolean {
  return (
    LOCAL_RABBITMQ_HOSTS.has(hostname) ||
    hostname.startsWith('127.') ||
    hostname.endsWith('.localhost')
  );
}

function describeRabbitError(error: unknown): string {
  if (error instanceof RabbitMQConfigError) return error.message;
  if (error instanceof Error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? `${error.name} (${code})` : error.name;
  }

  return `non-Error ${typeof error}`;
}

type RabbitEnv = Record<string, string | undefined>;

function legacyLocalUrl(env: RabbitEnv): string {
  const user = encodeURIComponent(env.RABBITMQ_USER || 'guest');
  const pass = encodeURIComponent(env.RABBITMQ_PASS || 'guest');
  const host = env.RABBITMQ_HOST || 'localhost';

  return `amqp://${user}:${pass}@${host}:5672?heartbeat=60`;
}

/**
 * Resolves the broker URL only when a connection is actually needed. This keeps
 * build/import time free of environment checks so missing hosted config does not
 * break Vercel builds; it fails on first use instead.
 */
export function resolveRabbitUrl(env: RabbitEnv = process.env): string {
  const isVercel = env.VERCEL === '1';
  const rawUrl = env.RABBITMQ_URL?.trim();

  if (!rawUrl) {
    if (isVercel) {
      throw new RabbitMQConfigError(
        'On Vercel, RABBITMQ_URL must be set to a hosted amqps:// broker URL.'
      );
    }

    return legacyLocalUrl(env);
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new RabbitMQConfigError('RABBITMQ_URL is not a valid URL.');
  }

  if (!SUPPORTED_PROTOCOLS.has(parsed.protocol)) {
    throw new RabbitMQConfigError('RABBITMQ_URL must use amqp:// or amqps://.');
  }

  if (!parsed.hostname) {
    throw new RabbitMQConfigError('RABBITMQ_URL must include a broker host.');
  }

  if (isVercel) {
    if (parsed.protocol !== 'amqps:') {
      throw new RabbitMQConfigError(
        'On Vercel, RABBITMQ_URL must use amqps:// (TLS).'
      );
    }

    const hostname = normalizeHostname(parsed.hostname);
    if (isLocalRabbitHost(hostname)) {
      throw new RabbitMQConfigError(
        'On Vercel, RABBITMQ_URL must not target a local or Docker broker host.'
      );
    }
  }

  return rawUrl;
}

function describeBroker(url: string): string {
  try {
    const { protocol, host } = new URL(url);
    return `${protocol}//${host}`;
  } catch {
    return 'configured broker';
  }
}

let connection: amqp.ChannelModel | null = null;
let channel: amqp.Channel | null = null;

function resetConnection() {
  channel = null;
  connection = null;
}

async function getChannel(): Promise<amqp.Channel> {
  // If we have a valid channel, return it
  if (channel) return channel;

  // Create connection if needed
  if (!connection) {
    const url = resolveRabbitUrl();
    console.log(`[RabbitMQ] Connecting to ${describeBroker(url)}...`);
    connection = await amqp.connect(url);

    // Handle connection errors gracefully instead of crashing the process
    connection.on('error', (err) => {
      console.error('[RabbitMQ] Connection error:', describeRabbitError(err));
      resetConnection();
    });

    connection.on('close', () => {
      console.warn('[RabbitMQ] Connection closed. Will reconnect on next publish.');
      resetConnection();
    });
  }

  // Create channel
  channel = await connection.createChannel();

  channel.on('error', (err) => {
    console.error('[RabbitMQ] Channel error:', describeRabbitError(err));
    channel = null;
  });

  channel.on('close', () => {
    console.warn('[RabbitMQ] Channel closed.');
    channel = null;
  });

  return channel;
}

export async function publishToQueue(queueName: string, message: string) {
  try {
    const ch = await getChannel();

    // Ensure queue exists
    await ch.assertQueue(queueName, { durable: true });

    const sent = ch.sendToQueue(queueName, Buffer.from(message));

    if (sent) {
      console.log(`[RabbitMQ] Sent ticket #${queueName} to AI worker`);
    } else {
      console.error('[RabbitMQ] Buffer full!');
    }
  } catch (error: unknown) {
    console.error('[RabbitMQ] Publish Error:', describeRabbitError(error));
    // Reset so next call creates a fresh connection
    resetConnection();

    // Misconfiguration must not look like a successful publish.
    if (error instanceof RabbitMQConfigError) throw error;
  }
}
