/**
 * When false, BullMQ is not registered (no Redis connection). Use for local dev
 * without Docker Redis. Jobs are not enqueued; see NoopQueueService.
 */
export const isQueueEnabled = (): boolean =>
  process.env.QUEUE_ENABLED !== 'false';
