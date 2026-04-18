import type { Agent } from "@synapsis/neuron";

export function createInvoiceScenarioAgent(): Agent {
  return {
    async run(prompt: string) {
      const payload = JSON.parse(prompt) as {
        kind: string;
        task?: string;
        input?: any;
        output?: any;
      };

      if (payload.kind === "critic-review") {
        return JSON.stringify({
          ok: true
        });
      }

      if (payload.kind === "repair") {
        return JSON.stringify(payload.output);
      }

      if (payload.task?.includes("Classify the uploaded document type")) {
        return JSON.stringify({
          ...payload.input,
          documentTypeResult: classifyDocument(payload.input.textExtraction.rawText)
        });
      }

      if (payload.task?.includes("Extract structured invoice data")) {
        return JSON.stringify({
          ...payload.input,
          invoiceExtraction: extractInvoice(payload.input)
        });
      }

      if (payload.task?.includes("Normalize the supplier identity")) {
        return JSON.stringify({
          ...payload.input,
          normalizedSupplier: normalizeSupplier(payload.input)
        });
      }

      if (payload.task?.includes("Assess invoice risk")) {
        return JSON.stringify({
          ...payload.input,
          riskAssessment: assessRisk(payload.input)
        });
      }

      if (payload.task?.includes("Write a short operator summary")) {
        return JSON.stringify({
          ...payload.input,
          accountingSummary: buildSummary(payload.input)
        });
      }

      throw new Error(`Unsupported mock prompt: ${payload.task ?? payload.kind}`);
    },
    buildPrompt(details) {
      return JSON.stringify({
        kind: "prompt",
        task: details.prompt.task,
        input: details.input
      });
    },
    buildRepairPrompt(details) {
      return JSON.stringify({
        kind: "repair",
        task: details.prompt.task,
        input: details.input,
        output: details.output
      });
    },
    buildLearningExample({ input, output }) {
      return {
        input,
        output
      };
    },
    buildCritiqueReviewPrompt(details) {
      return JSON.stringify({
        kind: "critic-review",
        task: details.prompt.task,
        input: details.input,
        output: details.output
      });
    },
    buildCritiqueApplyPrompt(details) {
      return JSON.stringify({
        kind: "critic-apply",
        task: details.prompt.task,
        input: details.input,
        output: details.output
      });
    }
  };
}

function classifyDocument(rawText: string) {
  const normalized = rawText.toLowerCase();

  if (normalized.includes("invoice number")) {
    return {
      documentType: "invoice",
      confidence: 0.98,
      reason: "The text contains invoice markers such as invoice number, totals, and currency."
    };
  }

  if (normalized.includes("contract appendix") || normalized.includes("framework agreement")) {
    return {
      documentType: "contract",
      confidence: 0.93,
      reason: "The text contains contract and appendix language rather than payable fields."
    };
  }

  return {
    documentType: "unknown",
    confidence: 0.41,
    reason: "The text is too weak or incomplete to classify confidently."
  };
}

function extractInvoice(input: any) {
  if (input.documentTypeResult.documentType !== "invoice") {
    return {
      skipped: true,
      reason: `Document type ${input.documentTypeResult.documentType} is not invoice.`,
      validationIssues: []
    };
  }

  const rawText = String(input.textExtraction.rawText ?? "");
  const supplierName = readField(rawText, "Supplier") ?? "";
  const supplierVatCode = readField(rawText, "Supplier VAT") ?? undefined;
  const supplierAddress = readField(rawText, "Supplier Address") ?? undefined;
  const invoiceNumber = readField(rawText, "Invoice Number") ?? "";
  const invoiceDate = readField(rawText, "Invoice Date") ?? "";
  const dueDate = readField(rawText, "Due Date") ?? "";
  const currency = readField(rawText, "Currency") ?? "USD";
  const subtotal = parseNumber(readField(rawText, "Subtotal"));
  const vatAmount = parseNumber(readField(rawText, "VAT Amount"));
  const total = parseNumber(readField(rawText, "Total"));
  const lineItems = readLineItems(rawText);
  const validationIssues: string[] = [];

  if (!invoiceNumber) {
    validationIssues.push("Missing invoice number.");
  }

  if (!invoiceDate) {
    validationIssues.push("Missing invoice date.");
  }

  if (!dueDate) {
    validationIssues.push("Missing due date.");
  }

  if (total <= 0) {
    validationIssues.push("Missing or invalid invoice total.");
  }

  return {
    skipped: false,
    validationIssues,
    data: {
      supplierName,
      ...(supplierVatCode ? { supplierVatCode } : {}),
      ...(supplierAddress ? { supplierAddress } : {}),
      invoiceNumber,
      invoiceDate,
      ...(dueDate ? { dueDate } : {}),
      currency,
      subtotal,
      vatAmount,
      total,
      lineItems,
      hasVat: vatAmount > 0,
      isComplete: validationIssues.length === 0
    }
  };
}

function normalizeSupplier(input: any) {
  const data = input.invoiceExtraction.data;

  if (input.invoiceExtraction.skipped || !data) {
    return {
      skipped: true,
      reason: input.invoiceExtraction.reason ?? "No invoice data to normalize.",
      matchingHints: []
    };
  }

  return {
    skipped: false,
    normalizedSupplierName: data.supplierName.trim().replace(/\s+/g, " "),
    ...(data.supplierVatCode ? { probableTaxId: data.supplierVatCode } : {}),
    ...(data.supplierAddress ? { normalizedAddress: data.supplierAddress } : {}),
    matchingHints: ["exact_name_match", data.supplierVatCode ? "vat_present" : "vat_missing"].filter(Boolean)
  };
}

function assessRisk(input: any) {
  if (input.invoiceExtraction.skipped || !input.invoiceExtraction.data) {
    return {
      skipped: true,
      reason: input.invoiceExtraction.reason ?? "Invoice extraction unavailable.",
      riskLevel: "high",
      missingFields: ["invoice extraction unavailable"],
      warnings: [],
      requiresManualReview: true
    };
  }

  const missingFields = [...input.invoiceExtraction.validationIssues];
  const warnings: string[] = [];

  if ((input.textExtraction.extractionConfidence ?? 0) < 0.5) {
    warnings.push("Low extraction confidence.");
  }

  const data = input.invoiceExtraction.data;
  const lineItemsTotal = roundToTwoDecimals(
    data.lineItems.reduce((sum: number, item: any) => sum + item.total, 0)
  );

  if (data.lineItems.length > 0 && lineItemsTotal !== roundToTwoDecimals(data.subtotal)) {
    warnings.push("Line items do not sum to subtotal.");
  }

  const requiresManualReview = missingFields.length > 0 || warnings.length > 0;

  return {
    skipped: false,
    riskLevel: requiresManualReview ? "high" : "low",
    missingFields,
    warnings,
    requiresManualReview
  };
}

function buildSummary(input: any) {
  if (input.workflowDecision.outcome === "unsupported") {
    return {
      skipped: true,
      reason: "Unsupported documents do not need an accounting summary."
    };
  }

  const data = input.invoiceExtraction.data;

  return {
    skipped: false,
    summary:
      input.workflowDecision.outcome === "auto_approved"
        ? `Invoice ${data.invoiceNumber} from ${data.supplierName} was auto-approved for ${data.total} ${data.currency}.`
        : `Invoice intake requires manual review because ${input.workflowDecision.reasons.join(" ")}`
  };
}

function readField(text: string, label: string): string | undefined {
  const match = text.match(new RegExp(`^${label}:\\s*(.*)$`, "im"));
  return match?.[1]?.trim() || undefined;
}

function parseNumber(value: string | undefined): number {
  const numeric = Number((value ?? "").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
}

function readLineItems(text: string) {
  return text
    .split("\n")
    .filter((line) => line.toLowerCase().startsWith("line item"))
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      const description = parts[0]?.split(":")[1]?.trim() ?? "Item";
      const quantity = parseNumber(parts[1]?.replace("qty", "").trim());
      const unitPrice = parseNumber(parts[2]?.replace("unit price", "").trim());
      const total = parseNumber(parts[3]?.replace("total", "").trim());

      return {
        description,
        quantity,
        unitPrice,
        total
      };
    });
}

function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

