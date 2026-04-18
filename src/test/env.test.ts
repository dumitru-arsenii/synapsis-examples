import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loadAppEnv } from "../config/env.js";

const originalCwd = process.cwd();
const tempDirs: string[] = [];

afterEach(async () => {
  process.chdir(originalCwd);

  await Promise.all(
    tempDirs.splice(0, tempDirs.length).map((dirPath) =>
      rm(dirPath, {
        recursive: true,
        force: true
      })
    )
  );
});

describe("loadAppEnv", () => {
  it("loads values from .env in the current working directory", async () => {
    const dirPath = await mkdtemp(join(tmpdir(), "synapsis-env-"));
    tempDirs.push(dirPath);

    await writeFile(
      join(dirPath, ".env"),
      [
        "PORT=4010",
        "OPENAI_API_KEY=test-key",
        "UPLOAD_DIR=./tmp-uploads"
      ].join("\n")
    );

    process.chdir(dirPath);

    const env = await loadAppEnv({});

    expect(env.PORT).toBe(4010);
    expect(env.OPENAI_API_KEY).toBe("test-key");
    expect(await realpath(env.uploadDirAbsolute)).toBe(await realpath(join(dirPath, "tmp-uploads")));
  });

  it("lets explicit process values override .env file values", async () => {
    const dirPath = await mkdtemp(join(tmpdir(), "synapsis-env-override-"));
    tempDirs.push(dirPath);

    await writeFile(
      join(dirPath, ".env"),
      [
        "PORT=4010",
        "OPENAI_MODEL=gpt-5.4-mini"
      ].join("\n")
    );

    process.chdir(dirPath);

    const env = await loadAppEnv({
      PORT: "4020",
      OPENAI_MODEL: "gpt-5.4"
    });

    expect(env.PORT).toBe(4020);
    expect(env.OPENAI_MODEL).toBe("gpt-5.4");
  });
});
