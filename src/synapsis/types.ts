import { createBrain } from "@synapsis/brain";
import type { Cortex } from "@synapsis/cortex";
import type { Agent } from "@synapsis/neuron";
import type { InvoiceIntakeRepositories } from "../db/repositories.js";
import type { ExtractedTextPayload } from "../storage/file-storage.js";

export type InvoiceIntakeBrain = ReturnType<typeof createBrain>;
export type InvoiceIntakeLogger = Pick<Console, "info" | "warn" | "error">;

export interface InvoiceIntakeRuntimeOptions {
  agent: Agent;
  cortex: Cortex;
  repositories: InvoiceIntakeRepositories;
  extractTextFromFile: (filePath: string, mimeType: string) => Promise<ExtractedTextPayload>;
  logger?: InvoiceIntakeLogger;
  pathwayWaitTimeoutMs?: number;
}

export interface AuditDefinition {
  uploadId?: string;
  phase: string;
  message: string;
  metadata: Record<string, unknown>;
}
