import { addAudit } from "../dependencies.js";
import { brain } from "../brain.js";
import { INVOICE_INTAKE_ACTION_KEYS } from "../constants.js";
import { roundToTwoDecimals } from "../helpers.js";
import { RiskAssessedStateSchema, WorkflowDecisionStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_ACTION_KEYS.applyWorkflowDecision;

export const applyWorkflowDecisionAction = brain.createAction({
  key,
  name: key,
  description: "Turn AI outputs into a deterministic branch decision.",
  input: RiskAssessedStateSchema,
  output: WorkflowDecisionStateSchema,
  run: async (input) => {
    const reasons = [...input.workflowNotes];
    let outcome: "auto_approved" | "manual_review" | "unsupported" = "auto_approved";

    if (input.documentTypeResult.documentType === "unknown") {
      outcome = "manual_review";
      reasons.push("The document type could not be classified confidently.");
    } else if (input.documentTypeResult.documentType !== "invoice") {
      outcome = "unsupported";
      reasons.push(`The uploaded document was classified as ${input.documentTypeResult.documentType}.`);
    } else {
      const invoiceData = input.invoiceExtraction.data;

      if (input.invoiceExtraction.skipped || !invoiceData) {
        outcome = "manual_review";
        reasons.push(input.invoiceExtraction.reason ?? "Invoice extraction was skipped.");
      }

      reasons.push(...input.invoiceExtraction.validationIssues);

      if (invoiceData) {
        const lineItemsTotal = roundToTwoDecimals(
          invoiceData.lineItems.reduce((sum, item) => sum + item.total, 0)
        );

        if (invoiceData.lineItems.length > 0 && lineItemsTotal !== roundToTwoDecimals(invoiceData.subtotal)) {
          reasons.push("The subtotal does not match the sum of line items.");
        }

        if (!invoiceData.isComplete) {
          reasons.push("The invoice is incomplete.");
        }
      }

      reasons.push(...input.riskAssessment.missingFields, ...input.riskAssessment.warnings);

      if (input.riskAssessment.requiresManualReview) {
        outcome = "manual_review";
      }

      if (reasons.length === 0) {
        reasons.push("The invoice was extracted cleanly and passed deterministic checks.");
      }
    }

    await addAudit({
      uploadId: input.uploadId,
      phase: "decision",
      message: "Computed workflow branch for the uploaded document.",
      metadata: {
        outcome,
        reasons
      }
    });

    return {
      ...input,
      workflowDecision: {
        outcome,
        reasons
      }
    };
  }
});
