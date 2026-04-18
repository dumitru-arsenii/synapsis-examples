import type { InvoiceIntakeRepositories } from "../db/repositories.js";

export interface InvoiceIntakeHealthChecks {
  mongo: () => Promise<boolean>;
  redis: () => Promise<boolean>;
  openAIConfigured: boolean;
}

export interface InvoiceIntakeAppDependencies {
  repositories: InvoiceIntakeRepositories;
  uploadDir: string;
  healthChecks: InvoiceIntakeHealthChecks;
}
