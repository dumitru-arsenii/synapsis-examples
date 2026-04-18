import express from "express";
import { apiErrorHandler } from "./api/middleware/error-handler.js";
import { createApiRouter } from "./api/router.js";
import type { InvoiceIntakeAppDependencies } from "./api/types.js";

export type { InvoiceIntakeAppDependencies } from "./api/types.js";

export function createInvoiceIntakeApp(dependencies: InvoiceIntakeAppDependencies) {
  const app = express();

  app.use(express.json());
  app.use(createApiRouter(dependencies));
  app.use(apiErrorHandler);

  return app;
}
