import { addAudit, logger } from "../dependencies.js";
import { brain } from "../brain.js";
import { INVOICE_INTAKE_ACTION_KEYS } from "../constants.js";
import { NotificationStateSchema, SummaryGeneratedStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_ACTION_KEYS.emitNotification;

export const emitNotificationAction = brain.createAction({
  key,
  name: key,
  description: "Emit a mock notification describing the workflow outcome.",
  input: SummaryGeneratedStateSchema,
  output: NotificationStateSchema,
  run: async (input) => {
    const message =
      input.workflowDecision.outcome === "auto_approved"
        ? `Invoice ${input.invoiceExtraction.data?.invoiceNumber ?? "unknown"} auto-approved for ${input.invoiceExtraction.data?.total ?? "unknown"} ${input.invoiceExtraction.data?.currency ?? ""}.`
        : input.workflowDecision.outcome === "manual_review"
          ? `Document ${input.originalName} requires manual review.`
          : `Document ${input.originalName} was classified as unsupported.`;

    logger.info(message);

    await addAudit({
      uploadId: input.uploadId,
      phase: "notify",
      message: "Emitted a mock notification.",
      metadata: {
        message
      }
    });

    return {
      ...input,
      notification: {
        emitted: true,
        channel: "console",
        message
      }
    };
  }
});
