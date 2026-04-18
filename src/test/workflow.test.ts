import { stat } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createMemoryCortex } from "@synapsis/cortex/memory";
import type { Agent } from "@synapsis/neuron";
import { createInMemoryRepositories } from "../db/repositories.js";
import { extractTextFromStoredFile } from "../storage/file-storage.js";
import { brain, configureInvoiceIntakeSynapsis, processUploadedDocument } from "../synapsis/index.js";
import { WorkflowExecutionError } from "../synapsis/errors.js";
import { createInvoiceScenarioAgent } from "./mock-agent.js";

async function runScenario(fileName: string, agent: Agent = createInvoiceScenarioAgent()) {
  const repositories = createInMemoryRepositories();
  configureInvoiceIntakeSynapsis({
    agent,
    cortex: createMemoryCortex(),
    repositories,
    extractTextFromFile: extractTextFromStoredFile,
    pathwayWaitTimeoutMs: 1_000
  });
  const stopWorker = brain.startExecutionWorker("test-worker");
  const filePath = resolve(process.cwd(), "samples", fileName);
  const fileStat = await stat(filePath);

  try {
    const processed = await processUploadedDocument({
      uploadId: `upload-${fileName}`,
      filePath,
      mimeType: "text/plain",
      originalName: fileName,
      size: fileStat.size,
      receivedAt: new Date().toISOString()
    });

    return {
      repositories,
      processed
    };
  } finally {
    stopWorker();
  }
}

describe("invoice intake workflow", () => {
  it("auto-approves a clean invoice document", async () => {
    const { repositories, processed } = await runScenario("good-invoice.txt");

    expect(processed).toMatchObject({
      finalStatus: "completed"
    });

    const invoiceId = processed.invoiceId;
    expect(invoiceId).toBeTruthy();

    const invoice = await repositories.getInvoice(String(invoiceId));
    expect(invoice).toMatchObject({
      reviewStatus: "auto_approved",
      supplierName: "Northwind Industrial Supplies",
      invoiceNumber: "INV-2026-0045"
    });
  });

  it("routes incomplete invoices to manual review", async () => {
    const { repositories, processed } = await runScenario("incomplete-invoice.txt");

    expect(processed).toMatchObject({
      finalStatus: "manual_review",
      workflowDecision: {
        outcome: "manual_review"
      }
    });

    const taskId = processed.manualReviewTaskId;
    expect(taskId).toBeTruthy();

    const reviewTask = await repositories.getManualReviewTask(String(taskId));
    expect(reviewTask).toMatchObject({
      status: "open"
    });
  });

  it("gracefully marks non-invoice documents as unsupported", async () => {
    const { repositories, processed } = await runScenario("contract-appendix.txt");

    expect(processed).toMatchObject({
      finalStatus: "unsupported",
      workflowDecision: {
        outcome: "unsupported"
      }
    });

    const invoiceId = processed.invoiceId;
    expect(invoiceId).toBeUndefined();
    expect(await repositories.getDocument(String(processed.documentId))).toBeTruthy();
  });

  it("surfaces the failing step error instead of the generic pathway wrapper", async () => {
    const baseAgent = createInvoiceScenarioAgent();
    const failingAgent: Agent = {
      ...baseAgent,
      async run(prompt) {
        const payload = JSON.parse(prompt) as { task?: string };

        if (payload.task?.includes("Classify the uploaded document type")) {
          throw new Error("Document type classifier could not parse the extracted text.");
        }

        return baseAgent.run(prompt);
      }
    };

    await expect(runScenario("good-invoice.txt", failingAgent)).rejects.toMatchObject({
      name: "WorkflowExecutionError",
      message: "Document type classifier could not parse the extracted text.",
      code: "WORKFLOW_EXECUTION_FAILED",
      step: "detect-document-type"
    });
  });
});
