import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { openApiDocument } from "../openapi.js";

export function createDocsRouter() {
  const router = Router();

  router.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));
  router.get("/openapi.json", (_request, response) => {
    response.json(openApiDocument);
  });

  return router;
}
