import { z } from "@synapsis/neuron";

export const ProcessedDocumentStatusSchema = z.enum([
  "completed",
  "manual_review",
  "unsupported",
  "failed"
]);

export const ProcessUploadedDocumentInputSchema = z.object({
  uploadId: z.string(),
  filePath: z.string(),
  mimeType: z.string(),
  originalName: z.string(),
  size: z.number().nonnegative(),
  receivedAt: z.string()
});

export const WorkflowContextSchema = ProcessUploadedDocumentInputSchema.extend({
  workflowNotes: z.array(z.string())
});

export const ExtractedTextSchema = z.object({
  rawText: z.string(),
  extractionMethod: z.string(),
  extractionConfidence: z.number().min(0).max(1)
});

export const ExtractedTextStateSchema = WorkflowContextSchema.extend({
  textExtraction: ExtractedTextSchema
});

export const DocumentTypeResultSchema = z.object({
  documentType: z.enum(["invoice", "receipt", "contract", "unknown"]),
  confidence: z.number().min(0).max(1),
  reason: z.string()
});

export const DocumentTypedStateSchema = ExtractedTextStateSchema.extend({
  documentTypeResult: DocumentTypeResultSchema
});

export const RawDocumentSavedStateSchema = DocumentTypedStateSchema.extend({
  documentId: z.string()
});

export const InvoiceLineItemSchema = z.object({
  description: z.string(),
  quantity: z.number().nonnegative(),
  unitPrice: z.number().nonnegative(),
  total: z.number().nonnegative()
});

export const InvoiceExtractionSchema = z.object({
  supplierName: z.string(),
  supplierVatCode: z.string().optional(),
  supplierAddress: z.string().optional(),
  invoiceNumber: z.string(),
  invoiceDate: z.string(),
  dueDate: z.string().optional(),
  currency: z.string().length(3),
  subtotal: z.number().nonnegative(),
  vatAmount: z.number().nonnegative(),
  total: z.number().nonnegative(),
  lineItems: z.array(InvoiceLineItemSchema),
  hasVat: z.boolean(),
  isComplete: z.boolean()
});

export const InvoiceExtractionResultSchema = z.object({
  skipped: z.boolean(),
  reason: z.string().optional(),
  validationIssues: z.array(z.string()),
  data: InvoiceExtractionSchema.optional()
});

export const InvoiceExtractedStateSchema = RawDocumentSavedStateSchema.extend({
  invoiceExtraction: InvoiceExtractionResultSchema
});

export const NormalizedSupplierSchema = z.object({
  skipped: z.boolean(),
  reason: z.string().optional(),
  normalizedSupplierName: z.string().optional(),
  probableTaxId: z.string().optional(),
  normalizedAddress: z.string().optional(),
  matchingHints: z.array(z.string())
});

export const SupplierNormalizedStateSchema = InvoiceExtractedStateSchema.extend({
  normalizedSupplier: NormalizedSupplierSchema
});

export const RiskAssessmentSchema = z.object({
  skipped: z.boolean(),
  reason: z.string().optional(),
  riskLevel: z.enum(["low", "medium", "high"]).optional(),
  missingFields: z.array(z.string()),
  warnings: z.array(z.string()),
  requiresManualReview: z.boolean()
});

export const RiskAssessedStateSchema = SupplierNormalizedStateSchema.extend({
  riskAssessment: RiskAssessmentSchema
});

export const WorkflowDecisionSchema = z.object({
  outcome: z.enum(["auto_approved", "manual_review", "unsupported"]),
  reasons: z.array(z.string())
});

export const WorkflowDecisionStateSchema = RiskAssessedStateSchema.extend({
  workflowDecision: WorkflowDecisionSchema
});

export const ManualReviewStateSchema = WorkflowDecisionStateSchema.extend({
  manualReviewTaskId: z.string().optional()
});

export const InvoiceSavedStateSchema = ManualReviewStateSchema.extend({
  invoiceId: z.string().optional()
});

export const AccountingSummarySchema = z.object({
  skipped: z.boolean(),
  reason: z.string().optional(),
  summary: z.string().optional()
});

export const SummaryGeneratedStateSchema = InvoiceSavedStateSchema.extend({
  accountingSummary: AccountingSummarySchema
});

export const NotificationResultSchema = z.object({
  emitted: z.boolean(),
  channel: z.literal("console"),
  message: z.string()
});

export const NotificationStateSchema = SummaryGeneratedStateSchema.extend({
  notification: NotificationResultSchema
});

export const ProcessUploadedDocumentOutputSchema = NotificationStateSchema.extend({
  finalStatus: ProcessedDocumentStatusSchema
});

export type ProcessUploadedDocumentInput = z.infer<typeof ProcessUploadedDocumentInputSchema>;
export type ProcessUploadedDocumentOutput = z.infer<typeof ProcessUploadedDocumentOutputSchema>;
export type WorkflowDecisionState = z.infer<typeof WorkflowDecisionStateSchema>;
export type InvoiceExtractionResult = z.infer<typeof InvoiceExtractionResultSchema>;
export type InvoiceExtraction = z.infer<typeof InvoiceExtractionSchema>;
