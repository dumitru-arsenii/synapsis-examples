import { Router } from "express";
import { createDocsRouter } from "./routes/docs.js";
import { createDocumentsRouter } from "./routes/documents.js";
import { createHealthRouter } from "./routes/health.js";
import { createInvoicesRouter } from "./routes/invoices.js";
import { createUploadsRouter } from "./routes/uploads.js";
import type { InvoiceIntakeAppDependencies } from "./types.js";

export function createApiRouter(dependencies: InvoiceIntakeAppDependencies) {
  const router = Router();

  router.use(createDocsRouter());
  router.use(createHealthRouter(dependencies.healthChecks));
  router.use(createUploadsRouter(dependencies));
  router.use(createDocumentsRouter(dependencies.repositories));
  router.use(createInvoicesRouter(dependencies.repositories));

  return router;
}
