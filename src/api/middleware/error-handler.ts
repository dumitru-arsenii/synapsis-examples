import type { ErrorRequestHandler } from "express";
import { isWorkflowExecutionError } from "../../synapsis/errors.js";

export const apiErrorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (isWorkflowExecutionError(error)) {
    response.status(error.statusCode).json({
      error: error.message,
      code: error.code,
      ...(error.step ? { step: error.step } : {})
    });
    return;
  }

  response.status(500).json({
    error: error instanceof Error ? error.message : "Unexpected server error."
  });
};
