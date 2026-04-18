import { assessInvoiceRiskNeuron } from "./assess-invoice-risk.js";
import { detectDocumentTypeNeuron } from "./detect-document-type.js";
import { extractInvoiceDataNeuron } from "./extract-invoice-data.js";
import { generateAccountingSummaryNeuron } from "./generate-accounting-summary.js";
import { normalizeSupplierNeuron } from "./normalize-supplier.js";

export {
  assessInvoiceRiskNeuron,
  detectDocumentTypeNeuron,
  extractInvoiceDataNeuron,
  generateAccountingSummaryNeuron,
  normalizeSupplierNeuron
};

export const invoiceIntakeNeurons = {
  detectDocumentTypeNeuron,
  extractInvoiceDataNeuron,
  normalizeSupplierNeuron,
  assessInvoiceRiskNeuron,
  generateAccountingSummaryNeuron
} as const;

export type InvoiceIntakeNeurons = typeof invoiceIntakeNeurons;
