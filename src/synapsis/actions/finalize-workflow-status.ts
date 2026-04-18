import { addAudit } from "../dependencies.js";
import { brain } from "../brain.js";
import { INVOICE_INTAKE_ACTION_KEYS } from "../constants.js";
import { mapOutcomeToFinalStatus } from "../helpers.js";
import { NotificationStateSchema, ProcessUploadedDocumentOutputSchema } from "../schemas.js";

const key = INVOICE_INTAKE_ACTION_KEYS.finalizeWorkflowStatus;

export const finalizeWorkflowStatusAction = brain.createAction({
  key,
  name: key,
  description: "Finalize the synchronous workflow result returned by the API.",
  input: NotificationStateSchema,
  output: ProcessUploadedDocumentOutputSchema,
  run: async (input) => {
    const finalStatus = mapOutcomeToFinalStatus(input.workflowDecision.outcome);

    await addAudit({
      uploadId: input.uploadId,
      phase: "finalize",
      message: "Finalized workflow status.",
      metadata: {
        finalStatus
      }
    });

    return {
      ...input,
      finalStatus
    };
  }
});
