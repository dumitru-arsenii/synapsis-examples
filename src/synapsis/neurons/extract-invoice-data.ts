import { brain } from "../brain.js";
import { INVOICE_INTAKE_NEURON_KEYS } from "../constants.js";
import { InvoiceExtractedStateSchema, RawDocumentSavedStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_NEURON_KEYS.extractInvoiceData;

export const extractInvoiceDataNeuron = brain.createNeuron({
  key,
  name: key,
  description: "Extract structured invoice fields from the raw text when the document is an invoice.",
  input: RawDocumentSavedStateSchema,
  output: InvoiceExtractedStateSchema,
  prompt: {
    role: "Invoice extraction specialist",
    task: "Extract structured invoice data when the document is an invoice.",
    important: [
      "Return JSON only.",
      "Preserve all existing input fields unchanged.",
      "If documentTypeResult.documentType is not invoice, set invoiceExtraction.skipped to true and explain why.",
      "If extracting an invoice, populate invoiceExtraction.data and set validationIssues for anything missing or suspicious.",
      "Set data.isComplete to false when any important accounting field is missing."
    ]
  },
  critic: {
    strategy: "strict",
    sentence: "Be strict about invoice number, dates, totals, currency, and line-item consistency."
  },
  retries: {
    max: 2,
    postCriticRetries: 1
  }
});
