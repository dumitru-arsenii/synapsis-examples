import { brain } from "../brain.js";
import { INVOICE_INTAKE_NEURON_KEYS } from "../constants.js";
import { InvoiceSavedStateSchema, SummaryGeneratedStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_NEURON_KEYS.generateAccountingSummary;

export const generateAccountingSummaryNeuron = brain.createNeuron({
  key,
  name: key,
  description: "Generate a short human-readable operator summary for the final invoice outcome.",
  input: InvoiceSavedStateSchema,
  output: SummaryGeneratedStateSchema,
  prompt: {
    role: "Accounting operations summarizer",
    task: "Write a short operator summary for the processed document.",
    important: [
      "Return JSON only.",
      "Preserve all existing input fields unchanged.",
      "If the workflow decision outcome is unsupported, set accountingSummary.skipped to true.",
      "Otherwise provide a concise summary for accounting operators."
    ]
  },
  critic: false,
  retries: {
    max: 1
  }
});
