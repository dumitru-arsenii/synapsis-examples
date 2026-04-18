import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import multer from "multer";

export interface StoredUploadFile {
  filePath: string;
  mimeType: string;
  originalName: string;
  size: number;
}

export interface ExtractedTextPayload {
  rawText: string;
  extractionMethod: string;
  extractionConfidence: number;
}

export function createUploadMiddleware() {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 15 * 1024 * 1024
    }
  });
}

export async function storeIncomingFile(options: {
  uploadDir: string;
  uploadId: string;
  file: Express.Multer.File;
}): Promise<StoredUploadFile> {
  await mkdir(options.uploadDir, {
    recursive: true
  });

  const extension = extname(options.file.originalname);
  const safeBaseName = sanitizeFileName(options.file.originalname.replace(extension, ""));
  const fileName = `${options.uploadId}-${safeBaseName || randomUUID()}${extension}`;
  const filePath = join(options.uploadDir, fileName);

  await writeFile(filePath, options.file.buffer);

  return {
    filePath,
    mimeType: options.file.mimetype || "application/octet-stream",
    originalName: options.file.originalname,
    size: options.file.size
  };
}

export async function extractTextFromStoredFile(
  filePath: string,
  mimeType: string
): Promise<ExtractedTextPayload> {
  if (mimeType.startsWith("text/")) {
    const rawText = await readFile(filePath, "utf8");

    return {
      rawText: rawText.trim(),
      extractionMethod: "plain-text",
      extractionConfidence: 1
    };
  }

  if (mimeType === "application/pdf") {
    const buffer = await readFile(filePath);
    const pdfParse = (await import("pdf-parse")).default;
    const result = await pdfParse(buffer);

    return {
      rawText: result.text.trim(),
      extractionMethod: "pdf-parse",
      extractionConfidence: result.text.trim() ? 0.82 : 0.2
    };
  }

  if (mimeType.startsWith("image/")) {
    return {
      rawText: "OCR is not implemented in this demo for image uploads. Manual review is required.",
      extractionMethod: "ocr-stub",
      extractionConfidence: 0.2
    };
  }

  const fallback = await readFile(filePath, "utf8").catch(() => "");

  return {
    rawText: fallback.trim(),
    extractionMethod: "binary-fallback",
    extractionConfidence: fallback.trim() ? 0.4 : 0.1
  };
}

function sanitizeFileName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

