import { applyWorkflowDecisionAction } from "./apply-workflow-decision.js";
import { createManualReviewTaskAction } from "./create-manual-review-task.js";
import { emitNotificationAction } from "./emit-notification.js";
import { extractTextAction } from "./extract-text.js";
import { finalizeWorkflowStatusAction } from "./finalize-workflow-status.js";
import { initializeWorkflowContextAction } from "./initialize-workflow-context.js";
import { saveInvoiceAction } from "./save-invoice.js";
import { saveRawDocumentAction } from "./save-raw-document.js";

export {
  applyWorkflowDecisionAction,
  createManualReviewTaskAction,
  emitNotificationAction,
  extractTextAction,
  finalizeWorkflowStatusAction,
  initializeWorkflowContextAction,
  saveInvoiceAction,
  saveRawDocumentAction
};

export const invoiceIntakeActions = {
  initializeWorkflowContextAction,
  extractTextAction,
  saveRawDocumentAction,
  applyWorkflowDecisionAction,
  createManualReviewTaskAction,
  saveInvoiceAction,
  emitNotificationAction,
  finalizeWorkflowStatusAction
} as const;

export type InvoiceIntakeActions = typeof invoiceIntakeActions;
