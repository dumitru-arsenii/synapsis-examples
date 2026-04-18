import { randomUUID } from "node:crypto";
import { addAudit, repositories } from "../dependencies.js";
import { brain } from "../brain.js";
import { INVOICE_INTAKE_ACTION_KEYS } from "../constants.js";
import { now } from "../helpers.js";
import { DocumentTypedStateSchema, RawDocumentSavedStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_ACTION_KEYS.saveRawDocument;

export const saveRawDocumentAction = brain.createAction({
  key,
  name: key,
  description: "Persist the extracted text and document classification result.",
  input: DocumentTypedStateSchema,
  output: RawDocumentSavedStateSchema,
  run: async (input) => {
    const documentId = randomUUID();

    await repositories.saveDocument({
      _id: documentId,
      uploadId: input.uploadId,
      documentType: input.documentTypeResult.documentType,
      rawText: input.textExtraction.rawText,
      extractedTextSource: input.textExtraction.extractionMethod,
      confidence: input.documentTypeResult.confidence,
      detectionReason: input.documentTypeResult.reason,
      createdAt: now(),
      updatedAt: now()
    });

    await addAudit({
      uploadId: input.uploadId,
      phase: "saveRawDocument",
      message: "Saved raw document and classification metadata.",
      metadata: {
        documentId,
        documentType: input.documentTypeResult.documentType
      }
    });

    return {
      ...input,
      documentId
    };
  }
});
