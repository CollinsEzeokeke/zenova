import { logger, schedules } from "@trigger.dev/sdk/v3";

const CRON_EVERY_TWO_DAYS_AT_MIDNIGHT_UTC = "0 0 */2 * *";

export const redisKeepalivePing = schedules.task({
  id: "redis-keepalive-ping",
  cron: CRON_EVERY_TWO_DAYS_AT_MIDNIGHT_UTC,
  maxDuration: 60,
  run: async () => {
    const redisUrl = process.env.ZENOVA_UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.ZENOVA_UPSTASH_REDIS_REST_TOKEN;

    if (!redisUrl || !redisToken) {
      const message =
        "Missing ZENOVA_UPSTASH_REDIS_REST_URL or ZENOVA_UPSTASH_REDIS_REST_TOKEN env vars. Cannot perform keepalive ping.";
      logger.error(message);
      throw new Error(message);
    }

    const keepaliveUrl = `${redisUrl.replace(/\/$/, "")}/ping`;

    const response = await fetch(keepaliveUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${redisToken}`,
      },
    });

    if (!response.ok) {
      const errorBody = await response.text();
      logger.error("Redis keepalive ping failed", {
        status: response.status,
        statusText: response.statusText,
        errorBody,
      });
      throw new Error(
        `Redis keepalive ping failed with status ${response.status}: ${response.statusText}`,
      );
    }

    const body = await response.text();

    logger.log("Redis keepalive ping succeeded", {
      status: response.status,
      body,
    });
  },
});

