import type { ProcessUploadedDocumentOutput } from "../../synapsis/schemas.js";

export function toProcessedDocumentResponse(output: ProcessUploadedDocumentOutput) {
  return {
    finalStatus: output.finalStatus,
    documentType: output.documentTypeResult.documentType,
    reasons: output.workflowDecision.reasons,
    ...(output.documentId ? { documentId: output.documentId } : {}),
    ...(output.invoiceId ? { invoiceId: output.invoiceId } : {}),
    ...(output.manualReviewTaskId ? { manualReviewTaskId: output.manualReviewTaskId } : {}),
    ...(output.accountingSummary.summary ? { summary: output.accountingSummary.summary } : {})
  };
}
