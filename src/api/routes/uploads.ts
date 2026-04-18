import { randomUUID } from "node:crypto";
import { Router } from "express";
import { storeIncomingFile, createUploadMiddleware } from "../../storage/file-storage.js";
import { processUploadedDocument } from "../../synapsis/index.js";
import { asyncRoute } from "../middleware/async-route.js";
import { toProcessedDocumentResponse } from "../presenters/processed-document.js";
import type { InvoiceIntakeAppDependencies } from "../types.js";

export function createUploadsRouter(dependencies: Pick<InvoiceIntakeAppDependencies, "uploadDir">) {
  const router = Router();
  const upload = createUploadMiddleware();

  router.post(
    "/uploads",
    upload.single("file"),
    asyncRoute(async (request, response) => {
      if (!request.file) {
        response.status(400).json({
          error: "A multipart file field named \"file\" is required."
        });
        return;
      }

      const uploadId = randomUUID();
      const receivedAt = new Date().toISOString();
      const storedFile = await storeIncomingFile({
        uploadDir: dependencies.uploadDir,
        uploadId,
        file: request.file
      });

      const processed = await processUploadedDocument({
        uploadId,
        filePath: storedFile.filePath,
        mimeType: storedFile.mimeType,
        originalName: storedFile.originalName,
        size: storedFile.size,
        receivedAt
      });

      response.status(200).json(toProcessedDocumentResponse(processed));
    })
  );

  return router;
}
