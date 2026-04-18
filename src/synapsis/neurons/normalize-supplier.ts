import { brain } from "../brain.js";
import { INVOICE_INTAKE_NEURON_KEYS } from "../constants.js";
import { InvoiceExtractedStateSchema, SupplierNormalizedStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_NEURON_KEYS.normalizeSupplier;

export const normalizeSupplierNeuron = brain.createNeuron({
  key,
  name: key,
  description: "Normalize supplier fields and generate matching hints.",
  input: InvoiceExtractedStateSchema,
  output: SupplierNormalizedStateSchema,
  prompt: {
    role: "Supplier normalization assistant",
    task: "Normalize the supplier identity for downstream accounting.",
    important: [
      "Return JSON only.",
      "Preserve all existing input fields unchanged.",
      "If invoiceExtraction.skipped is true or invoiceExtraction.data is missing, set normalizedSupplier.skipped to true.",
      "Otherwise fill in normalized supplier name, probable tax id, normalized address, and matching hints."
    ]
  },
  critic: false,
  retries: {
    max: 1
  }
});
