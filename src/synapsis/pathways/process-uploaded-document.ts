import { brain } from "../brain.js";
import { PROCESS_UPLOADED_DOCUMENT_PATHWAY_KEY } from "../constants.js";
import { invoiceIntakeActions } from "../actions/index.js";
import { invoiceIntakeNeurons } from "../neurons/index.js";

export const processUploadedDocumentPathway = brain.createPathway({
  key: PROCESS_UPLOADED_DOCUMENT_PATHWAY_KEY,
  name: PROCESS_UPLOADED_DOCUMENT_PATHWAY_KEY,
  description: "Classify, extract, validate, branch, and persist one uploaded document.",
  steps: [
    invoiceIntakeActions.initializeWorkflowContextAction,
    invoiceIntakeActions.extractTextAction,
    invoiceIntakeNeurons.detectDocumentTypeNeuron,
    invoiceIntakeActions.saveRawDocumentAction,
    invoiceIntakeNeurons.extractInvoiceDataNeuron,
    invoiceIntakeNeurons.normalizeSupplierNeuron,
    invoiceIntakeNeurons.assessInvoiceRiskNeuron,
    invoiceIntakeActions.applyWorkflowDecisionAction,
    invoiceIntakeActions.createManualReviewTaskAction,
    invoiceIntakeActions.saveInvoiceAction,
    invoiceIntakeNeurons.generateAccountingSummaryNeuron,
    invoiceIntakeActions.emitNotificationAction,
    invoiceIntakeActions.finalizeWorkflowStatusAction
  ] as const
});
