import { randomUUID } from "node:crypto";
import { now } from "./helpers.js";
import type { InvoiceIntakeRepositories } from "../db/repositories.js";
import type {
  AuditDefinition,
  InvoiceIntakeLogger,
  InvoiceIntakeRuntimeOptions
} from "./types.js";

const unconfiguredError = (resource: string) =>
  new Error(`Invoice intake Synapsis ${resource} is not configured.`);

export let repositories = new Proxy(
  {},
  {
    get() {
      throw unconfiguredError("repositories");
    }
  }
) as InvoiceIntakeRepositories;

export let extractTextFromFile: InvoiceIntakeRuntimeOptions["extractTextFromFile"] = async () => {
  throw unconfiguredError("text extraction");
};

export let logger: InvoiceIntakeLogger = {
  info() {
    throw unconfiguredError("logger");
  },
  warn() {
    throw unconfiguredError("logger");
  },
  error() {
    throw unconfiguredError("logger");
  }
};

export let addAudit: (definition: AuditDefinition) => Promise<void> = async (_definition) => {
  throw unconfiguredError("audit logging");
};

export function configureInvoiceIntakeDependencies(options: InvoiceIntakeRuntimeOptions) {
  repositories = options.repositories;
  extractTextFromFile = options.extractTextFromFile;
  logger = options.logger ?? console;
  addAudit = async (definition: AuditDefinition) => {
    await options.repositories.addAuditEvent({
      _id: randomUUID(),
      ...(definition.uploadId ? { uploadId: definition.uploadId } : {}),
      phase: definition.phase,
      message: definition.message,
      metadata: definition.metadata,
      createdAt: now()
    });
  };
}
