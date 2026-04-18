import { brain } from "../brain.js";
import { INVOICE_INTAKE_NEURON_KEYS } from "../constants.js";
import { RiskAssessedStateSchema, SupplierNormalizedStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_NEURON_KEYS.assessInvoiceRisk;

export const assessInvoiceRiskNeuron = brain.createNeuron({
  key,
  name: key,
  description: "Assess whether the invoice should be auto-approved or manually reviewed.",
  input: SupplierNormalizedStateSchema,
  output: RiskAssessedStateSchema,
  prompt: {
    role: "Accounts payable risk reviewer",
    task: "Assess invoice risk, completeness, and whether manual review is required.",
    important: [
      "Return JSON only.",
      "Preserve all existing input fields unchanged.",
      "If invoiceExtraction.skipped is true or invoiceExtraction.data is missing, set riskAssessment.skipped to true and requiresManualReview to true.",
      "For invoice documents, set risk level, missing fields, warnings, and requiresManualReview."
    ]
  },
  critic: {
    strategy: "fallback",
    sentence: "Flag missing invoice numbers, inconsistent totals, suspicious suppliers, and weak extraction confidence."
  },
  retries: {
    max: 2,
    postCriticRetries: 1
  }
});
