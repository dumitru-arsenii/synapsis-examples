import { randomUUID } from "node:crypto";
import { addAudit, repositories } from "../dependencies.js";
import { brain } from "../brain.js";
import { INVOICE_INTAKE_ACTION_KEYS } from "../constants.js";
import { now } from "../helpers.js";
import { ManualReviewStateSchema, WorkflowDecisionStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_ACTION_KEYS.createManualReviewTask;

export const createManualReviewTaskAction = brain.createAction({
  key,
  name: key,
  description: "Create a manual review task when the branch requires operator attention.",
  input: WorkflowDecisionStateSchema,
  output: ManualReviewStateSchema,
  run: async (input) => {
    if (input.workflowDecision.outcome !== "manual_review") {
      return {
        ...input
      };
    }

    const manualReviewTaskId = randomUUID();

    await repositories.createManualReviewTask({
      _id: manualReviewTaskId,
      uploadId: input.uploadId,
      documentId: input.documentId,
      reason: input.workflowDecision.reasons.join(" | "),
      status: "open",
      createdAt: now()
    });

    await addAudit({
      uploadId: input.uploadId,
      phase: "manualReview",
      message: "Created a manual review task.",
      metadata: {
        manualReviewTaskId
      }
    });

    return {
      ...input,
      manualReviewTaskId
    };
  }
});
