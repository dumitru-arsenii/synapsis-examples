import { brain } from "../brain.js";
import { INVOICE_INTAKE_NEURON_KEYS } from "../constants.js";
import { DocumentTypedStateSchema, ExtractedTextStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_NEURON_KEYS.detectDocumentType;

export const detectDocumentTypeNeuron = brain.createNeuron({
  key,
  name: key,
  description: "Detect whether the uploaded file is an invoice, receipt, contract, or unknown document.",
  input: ExtractedTextStateSchema,
  output: DocumentTypedStateSchema,
  prompt: {
    role: "Document intake classifier",
    task: "Classify the uploaded document type from the extracted text and file metadata.",
    important: [
      "Return JSON only.",
      "Preserve all existing input fields unchanged.",
      "Set documentTypeResult.documentType to invoice, receipt, contract, or unknown.",
      "Use unknown if the extracted text is too weak to classify confidently."
    ]
  },
  critic: false,
  retries: {
    max: 1
  }
});
