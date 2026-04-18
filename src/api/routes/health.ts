import { Router } from "express";
import { asyncRoute } from "../middleware/async-route.js";
import type { InvoiceIntakeHealthChecks } from "../types.js";

export function createHealthRouter(healthChecks: InvoiceIntakeHealthChecks) {
  const router = Router();

  router.get(
    "/health",
    asyncRoute(async (_request, response) => {
      const [mongoOk, redisOk] = await Promise.all([
        healthChecks.mongo(),
        healthChecks.redis()
      ]);

      response.json({
        ok: mongoOk && redisOk,
        services: {
          mongo: mongoOk,
          redis: redisOk,
          openAIConfigured: healthChecks.openAIConfigured
        }
      });
    })
  );

  return router;
}
