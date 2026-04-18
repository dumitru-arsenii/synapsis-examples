export const INVOICE_INTAKE_ACTION_KEYS = {
  initializeWorkflowContext: "initialize-workflow-context",
  extractRawText: "extract-raw-text",
  saveRawDocument: "save-raw-document",
  applyWorkflowDecision: "apply-workflow-decision",
  createManualReviewTask: "create-manual-review-task",
  saveInvoice: "save-invoice",
  emitNotification: "emit-notification",
  finalizeWorkflowStatus: "finalize-workflow-status"
} as const;

export const INVOICE_INTAKE_NEURON_KEYS = {
  detectDocumentType: "detect-document-type",
  extractInvoiceData: "extract-invoice-data",
  normalizeSupplier: "normalize-supplier",
  assessInvoiceRisk: "assess-invoice-risk",
  generateAccountingSummary: "generate-accounting-summary"
} as const;

export const INVOICE_INTAKE_PATHWAY_KEYS = {
  processUploadedDocument: "process-uploaded-document"
} as const;

export const PROCESS_UPLOADED_DOCUMENT_PATHWAY_KEY =
  INVOICE_INTAKE_PATHWAY_KEYS.processUploadedDocument;
