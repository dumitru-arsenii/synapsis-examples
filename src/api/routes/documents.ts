import { Router } from "express";
import { asyncRoute } from "../middleware/async-route.js";
import type { InvoiceIntakeRepositories } from "../../db/repositories.js";

export function createDocumentsRouter(repositories: Pick<InvoiceIntakeRepositories, "getDocument">) {
  const router = Router();

  router.get(
    "/documents/:id",
    asyncRoute(async (request, response) => {
      const documentId = typeof request.params.id === "string" ? request.params.id : undefined;

      if (!documentId) {
        response.status(400).json({
          error: "Document id is required."
        });
        return;
      }

      const document = await repositories.getDocument(documentId);

      if (!document) {
        response.status(404).json({
          error: "Document not found."
        });
        return;
      }

      response.json(document);
    })
  );

  return router;
}
