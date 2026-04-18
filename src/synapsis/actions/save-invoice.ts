import { randomUUID } from "node:crypto";
import { addAudit, repositories } from "../dependencies.js";
import { brain } from "../brain.js";
import { INVOICE_INTAKE_ACTION_KEYS } from "../constants.js";
import { now } from "../helpers.js";
import { InvoiceSavedStateSchema, ManualReviewStateSchema } from "../schemas.js";

const key = INVOICE_INTAKE_ACTION_KEYS.saveInvoice;

export const saveInvoiceAction = brain.createAction({
  key,
  name: key,
  description: "Persist the normalized invoice record when one is available.",
  input: ManualReviewStateSchema,
  output: InvoiceSavedStateSchema,
  run: async (input) => {
    if (!input.invoiceExtraction.data) {
      return {
        ...input
      };
    }

    const invoiceId = randomUUID();
    const invoiceData = input.invoiceExtraction.data;

    await repositories.saveInvoice({
      _id: invoiceId,
      uploadId: input.uploadId,
      documentId: input.documentId,
      supplierName: input.normalizedSupplier.normalizedSupplierName ?? invoiceData.supplierName,
      ...(input.normalizedSupplier.probableTaxId
        ? {
            supplierVatCode: input.normalizedSupplier.probableTaxId
          }
        : invoiceData.supplierVatCode
          ? {
              supplierVatCode: invoiceData.supplierVatCode
            }
          : {}),
      ...(input.normalizedSupplier.normalizedAddress
        ? {
            supplierAddress: input.normalizedSupplier.normalizedAddress
          }
        : invoiceData.supplierAddress
          ? {
              supplierAddress: invoiceData.supplierAddress
            }
          : {}),
      invoiceNumber: invoiceData.invoiceNumber,
      invoiceDate: invoiceData.invoiceDate,
      ...(invoiceData.dueDate ? { dueDate: invoiceData.dueDate } : {}),
      currency: invoiceData.currency,
      subtotal: invoiceData.subtotal,
      vatAmount: invoiceData.vatAmount,
      total: invoiceData.total,
      lineItems: invoiceData.lineItems,
      paymentStatus: "pending",
      reviewStatus:
        input.workflowDecision.outcome === "auto_approved" ? "auto_approved" : "manual_review",
      riskLevel: input.riskAssessment.riskLevel ?? "medium",
      warnings: input.riskAssessment.warnings,
      createdAt: now(),
      updatedAt: now()
    });

    await addAudit({
      uploadId: input.uploadId,
      phase: "saveInvoice",
      message: "Saved normalized invoice data.",
      metadata: {
        invoiceId
      }
    });

    return {
      ...input,
      invoiceId
    };
  }
});
