/** Run before e2e imports AppModule — no Redis / BullMQ in tests. */
process.env.QUEUE_ENABLED = 'false';
