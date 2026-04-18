import { describe, expect, it } from "vitest";
import { createInMemoryRepositories } from "../db/repositories.js";
import { createMemoryCortex } from "@synapsis/cortex/memory";
import { createInvoiceIntakeApp } from "../app.js";
import { openApiDocument } from "../api/openapi.js";
import { extractTextFromStoredFile } from "../storage/file-storage.js";
import { configureInvoiceIntakeSynapsis } from "../synapsis/index.js";
import { createInvoiceScenarioAgent } from "./mock-agent.js";

describe("http surface", () => {
  it("publishes the minimal upload endpoint in the OpenAPI document", () => {
    expect(openApiDocument.paths["/uploads"]).toBeTruthy();
    expect("/runs/{runId}" in openApiDocument.paths).toBe(false);
  });

  it("creates an Express app with the invoice workflow wired in", () => {
    const repositories = createInMemoryRepositories();

    configureInvoiceIntakeSynapsis({
      agent: createInvoiceScenarioAgent(),
      cortex: createMemoryCortex(),
      repositories,
      extractTextFromFile: extractTextFromStoredFile,
      pathwayWaitTimeoutMs: 50
    });

    const app = createInvoiceIntakeApp({
      repositories,
      uploadDir: "./uploads",
      healthChecks: {
        mongo: async () => true,
        redis: async () => true,
        openAIConfigured: false
      }
    });

    expect(app).toBeTruthy();
    expect(typeof app.use).toBe("function");
    expect(typeof app.get).toBe("function");
    expect(typeof app.post).toBe("function");
  });
});
