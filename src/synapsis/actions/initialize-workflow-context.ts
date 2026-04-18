import { addAudit } from "../dependencies.js";
import { brain } from "../brain.js";
import { INVOICE_INTAKE_ACTION_KEYS } from "../constants.js";
import { ProcessUploadedDocumentInputSchema, WorkflowContextSchema } from "../schemas.js";

const key = INVOICE_INTAKE_ACTION_KEYS.initializeWorkflowContext;

export const initializeWorkflowContextAction = brain.createAction({
  key,
  name: key,
  description: "Prepare the initial workflow context for one uploaded file.",
  input: ProcessUploadedDocumentInputSchema,
  output: WorkflowContextSchema,
  run: async (input) => {
    await addAudit({
      uploadId: input.uploadId,
      phase: "init",
      message: "Initialized workflow context for the uploaded file.",
      metadata: {
        mimeType: input.mimeType,
        originalName: input.originalName
      }
    });

    return {
      ...input,
      workflowNotes: []
    };
  }
});
