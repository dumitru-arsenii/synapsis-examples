export class WorkflowExecutionError extends Error {
  readonly code = "WORKFLOW_EXECUTION_FAILED";
  readonly statusCode = 500;
  readonly step?: string;

  constructor(message: string, options?: { step?: string; cause?: unknown }) {
    super(message, options?.cause ? { cause: options.cause } : undefined);
    this.name = "WorkflowExecutionError";

    if (options?.step) {
      this.step = options.step;
    }
  }
}

export function isWorkflowExecutionError(error: unknown): error is WorkflowExecutionError {
  return error instanceof WorkflowExecutionError;
}
