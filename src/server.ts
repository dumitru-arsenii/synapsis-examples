import { createClient } from "redis";
import { createRedisCortex } from "@synapsis/cortex/redis";
import { createInvoiceIntakeApp } from "./app.js";
import { loadAppEnv } from "./config/env.js";
import { createMongoClient, createMongoRepositories } from "./db/repositories.js";
import { extractTextFromStoredFile } from "./storage/file-storage.js";
import { createConfiguredOpenAIAgent } from "./synapsis/agent.js";
import { brain, configureInvoiceIntakeSynapsis } from "./synapsis/index.js";

void main().catch(async (error) => {
  console.error(error);
  const env = await loadAppEnv().catch(() => null);

  if (env && usesDockerServiceHostname(env.MONGODB_URL, "mongo")) {
    console.error(
      'Local startup hint: `mongo` is a Docker Compose hostname. For `pnpm start` or `tsx watch src/server.ts`, use `mongodb://127.0.0.1:27017`.'
    );
  }

  if (env && usesDockerServiceHostname(env.REDIS_URL, "redis")) {
    console.error(
      'Local startup hint: `redis` is a Docker Compose hostname. For `pnpm start` or `tsx watch src/server.ts`, use `redis://127.0.0.1:6379`.'
    );
  }

  process.exitCode = 1;
});

async function main() {
  const env = await loadAppEnv();

  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required to run the invoice intake example.");
  }

  const mongoClient = await createMongoClient(env.MONGODB_URL);
  const repositories = createMongoRepositories(mongoClient.db(env.MONGODB_DB));
  const redisHealthClient = createClient({
    url: env.REDIS_URL
  });

  await redisHealthClient.connect();

  configureInvoiceIntakeSynapsis({
    agent: createConfiguredOpenAIAgent({
      apiKey: env.OPENAI_API_KEY,
      model: env.OPENAI_MODEL
    }),
    cortex: createRedisCortex({
      url: env.REDIS_URL,
      keyPrefix: env.CORTEX_KEY_PREFIX
    }),
    repositories,
    extractTextFromFile: extractTextFromStoredFile,
    pathwayWaitTimeoutMs: env.PATHWAY_WAIT_TIMEOUT_MS,
    logger: console
  });

  const stopWorker = brain.startExecutionWorker("invoice-intake-api-worker");
  const app = createInvoiceIntakeApp({
    repositories,
    uploadDir: env.uploadDirAbsolute,
    healthChecks: {
      mongo: async () => {
        try {
          await mongoClient.db(env.MONGODB_DB).command({
            ping: 1
          });
          return true;
        } catch {
          return false;
        }
      },
      redis: async () => {
        try {
          await redisHealthClient.ping();
          return true;
        } catch {
          return false;
        }
      },
      openAIConfigured: true
    }
  });

  const server = app.listen(env.PORT, () => {
    console.log(`Invoice intake API listening on http://localhost:${env.PORT}`);
    console.log(`Swagger docs available at http://localhost:${env.PORT}/docs`);
  });

  const shutdown = async () => {
    stopWorker();
    server.close();
    await redisHealthClient.quit().catch(() => undefined);
    await mongoClient.close().catch(() => undefined);
  };

  process.on("SIGINT", () => {
    void shutdown();
  });

  process.on("SIGTERM", () => {
    void shutdown();
  });
}

function usesDockerServiceHostname(connectionString: string, expectedHost: string): boolean {
  try {
    return new URL(connectionString).hostname === expectedHost;
  } catch {
    return false;
  }
}
