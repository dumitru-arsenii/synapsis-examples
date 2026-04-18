import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-5.4-mini"),
  REDIS_URL: z.string().default("redis://127.0.0.1:6379"),
  MONGODB_URL: z.string().default("mongodb://127.0.0.1:27017"),
  MONGODB_DB: z.string().default("synapsis_invoice_demo"),
  UPLOAD_DIR: z.string().default("./uploads"),
  CORTEX_KEY_PREFIX: z.string().default("synapsis:invoice-demo:"),
  PATHWAY_WAIT_TIMEOUT_MS: z.coerce.number().int().positive().default(120000)
});

export type AppEnv = z.infer<typeof envSchema> & {
  uploadDirAbsolute: string;
};

export async function loadAppEnv(source: NodeJS.ProcessEnv = process.env): Promise<AppEnv> {
  const fileEnv = await loadDotEnvFiles(process.cwd());
  const parsed = envSchema.parse({
    ...fileEnv,
    ...source
  });
  const uploadDirAbsolute = resolve(process.cwd(), parsed.UPLOAD_DIR);

  await mkdir(uploadDirAbsolute, {
    recursive: true
  });

  return {
    ...parsed,
    uploadDirAbsolute
  };
}

async function loadDotEnvFiles(cwd: string): Promise<Record<string, string>> {
  const rootEnv = await loadDotEnvFile(resolve(cwd, ".env"));
  const localEnv = await loadDotEnvFile(resolve(cwd, ".env.local"));

  return {
    ...rootEnv,
    ...localEnv
  };
}

async function loadDotEnvFile(filePath: string): Promise<Record<string, string>> {
  try {
    const content = await readFile(filePath, "utf8");

    return parseDotEnv(content);
  } catch (error) {
    if (isMissingFile(error)) {
      return {};
    }

    throw error;
  }
}

function parseDotEnv(content: string): Record<string, string> {
  const env: Record<string, string> = {};

  for (const rawLine of content.split(/\r?\n/u)) {
    const line = rawLine.trim();

    if (!line || line.startsWith("#")) {
      continue;
    }

    const normalized = line.startsWith("export ") ? line.slice(7) : line;
    const separatorIndex = normalized.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = normalized.slice(0, separatorIndex).trim();
    let value = normalized.slice(separatorIndex + 1).trim();

    if (!key) {
      continue;
    }

    if (
      (value.startsWith("\"") && value.endsWith("\"")) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  }

  return env;
}

function isMissingFile(error: unknown): error is NodeJS.ErrnoException {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}
