import { brain, configureInvoiceIntakeBrain } from "./brain.js";
import { configureInvoiceIntakeDependencies } from "./dependencies.js";
import { invoiceIntakeActions } from "./actions/index.js";
import { WorkflowExecutionError } from "./errors.js";
import { invoiceIntakeNeurons } from "./neurons/index.js";
import { processUploadedDocumentPathway } from "./pathways/process-uploaded-document.js";
import type { ProcessUploadedDocumentInput } from "./schemas.js";
import type { InvoiceIntakeRuntimeOptions } from "./types.js";

export {
  brain,
  invoiceIntakeActions as actions,
  invoiceIntakeNeurons as neurons,
  processUploadedDocumentPathway
};

export type { InvoiceIntakeRuntimeOptions } from "./types.js";

export function configureInvoiceIntakeSynapsis(options: InvoiceIntakeRuntimeOptions) {
  configureInvoiceIntakeDependencies(options);
  configureInvoiceIntakeBrain(options);

  return {
    brain,
    actions: invoiceIntakeActions,
    neurons: invoiceIntakeNeurons,
    processUploadedDocumentPathway
  };
}

export async function processUploadedDocument(input: ProcessUploadedDocumentInput) {
  const result = await processUploadedDocumentPathway.safeExecute(input);

  if (!result.success) {
    throw toWorkflowExecutionError(result.error, result.details);
  }

  return result.output;
}

export function startInvoiceIntakeWorker(label?: string) {
  return brain.startExecutionWorker(label ?? "invoice-intake-worker");
}

function toWorkflowExecutionError(error: unknown, details: Record<string, unknown>) {
  const failedStep = findFailedStep(details);

  if (failedStep?.error) {
    return new WorkflowExecutionError(failedStep.error, {
      step: failedStep.key ?? failedStep.name,
      cause: error
    });
  }

  if (error instanceof Error && error.message) {
    return new WorkflowExecutionError(error.message, {
      cause: error
    });
  }

  if (typeof error === "string" && error) {
    return new WorkflowExecutionError(error);
  }

  return new WorkflowExecutionError(
    "The document workflow failed before producing a final output."
  );
}

function findFailedStep(details: Record<string, unknown>) {
  const steps = details.steps;

  if (!Array.isArray(steps)) {
    return null;
  }

  for (let index = steps.length - 1; index >= 0; index -= 1) {
    const step = steps[index];

    if (!step || typeof step !== "object") {
      continue;
    }

    const status = "status" in step ? step.status : undefined;
    const error = "error" in step ? step.error : undefined;

    if (status === "failed" && typeof error === "string" && error) {
      return {
        key: typeof ("key" in step ? step.key : undefined) === "string" ? step.key : undefined,
        name: typeof ("name" in step ? step.name : undefined) === "string" ? step.name : undefined,
        error
      };
    }
  }

  return null;
}
