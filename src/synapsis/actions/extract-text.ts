import { addAudit, extractTextFromFile } from "../dependencies.js";
import { brain } from "../brain.js";
import { INVOICE_INTAKE_ACTION_KEYS } from "../constants.js";
import { ExtractedTextStateSchema, WorkflowContextSchema } from "../schemas.js";

const key = INVOICE_INTAKE_ACTION_KEYS.extractRawText;

export const extractTextAction = brain.createAction({
  key,
  name: key,
  description: "Extract raw text from the uploaded file using deterministic logic.",
  input: WorkflowContextSchema,
  output: ExtractedTextStateSchema,
  run: async (input) => {
    const extraction = await extractTextFromFile(input.filePath, input.mimeType);
    const workflowNotes = [...input.workflowNotes];

    if (!extraction.rawText.trim()) {
      workflowNotes.push("Text extraction returned an empty string.");
    }

    await addAudit({
      uploadId: input.uploadId,
      phase: "extractText",
      message: "Extracted raw text from the uploaded file.",
      metadata: {
        ...extraction
      }
    });

    return {
      ...input,
      workflowNotes,
      textExtraction: extraction
    };
  }
});
