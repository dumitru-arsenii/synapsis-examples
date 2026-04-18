import { MongoClient, type Collection, type Db } from "mongodb";

export interface DocumentRecord {
  _id: string;
  uploadId: string;
  documentType: "invoice" | "receipt" | "contract" | "unknown";
  rawText: string;
  extractedTextSource: string;
  confidence: number;
  detectionReason: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceLineItemRecord {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceRecord {
  _id: string;
  uploadId: string;
  documentId: string;
  supplierName: string;
  supplierVatCode?: string;
  supplierAddress?: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  currency: string;
  subtotal: number;
  vatAmount: number;
  total: number;
  lineItems: InvoiceLineItemRecord[];
  paymentStatus: "pending";
  reviewStatus: "auto_approved" | "manual_review";
  riskLevel: "low" | "medium" | "high";
  warnings: string[];
  operatorSummary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ManualReviewTaskRecord {
  _id: string;
  uploadId: string;
  documentId?: string;
  invoiceId?: string;
  reason: string;
  status: "open";
  createdAt: string;
}

export interface AuditEventRecord {
  _id: string;
  uploadId?: string;
  phase: string;
  message: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface InvoiceIntakeRepositories {
  saveDocument(record: DocumentRecord): Promise<DocumentRecord>;
  getDocument(id: string): Promise<DocumentRecord | null>;
  saveInvoice(record: InvoiceRecord): Promise<InvoiceRecord>;
  getInvoice(id: string): Promise<InvoiceRecord | null>;
  createManualReviewTask(record: ManualReviewTaskRecord): Promise<ManualReviewTaskRecord>;
  getManualReviewTask(id: string): Promise<ManualReviewTaskRecord | null>;
  addAuditEvent(record: AuditEventRecord): Promise<AuditEventRecord>;
  listAuditEventsByUpload(uploadId: string): Promise<AuditEventRecord[]>;
}

type Collections = {
  documents: Collection<DocumentRecord>;
  invoices: Collection<InvoiceRecord>;
  manualReviewTasks: Collection<ManualReviewTaskRecord>;
  auditEvents: Collection<AuditEventRecord>;
};

export function createMongoRepositories(db: Db): InvoiceIntakeRepositories {
  const collections: Collections = {
    documents: db.collection<DocumentRecord>("documents"),
    invoices: db.collection<InvoiceRecord>("invoices"),
    manualReviewTasks: db.collection<ManualReviewTaskRecord>("manual_review_tasks"),
    auditEvents: db.collection<AuditEventRecord>("audit_events")
  };

  return {
    async saveDocument(record) {
      await collections.documents.updateOne(
        { _id: record._id },
        {
          $set: record
        },
        {
          upsert: true
        }
      );

      return record;
    },
    async getDocument(id) {
      return collections.documents.findOne({
        _id: id
      });
    },
    async saveInvoice(record) {
      await collections.invoices.updateOne(
        { _id: record._id },
        {
          $set: record
        },
        {
          upsert: true
        }
      );

      return record;
    },
    async getInvoice(id) {
      return collections.invoices.findOne({
        _id: id
      });
    },
    async createManualReviewTask(record) {
      await collections.manualReviewTasks.insertOne(record);
      return record;
    },
    async getManualReviewTask(id) {
      return collections.manualReviewTasks.findOne({
        _id: id
      });
    },
    async addAuditEvent(record) {
      await collections.auditEvents.insertOne(record);
      return record;
    },
    async listAuditEventsByUpload(uploadId) {
      return collections.auditEvents.find({ uploadId }).sort({ createdAt: 1 }).toArray();
    }
  };
}

export async function createMongoClient(url: string): Promise<MongoClient> {
  const client = new MongoClient(url);

  await client.connect();

  return client;
}

export function createInMemoryRepositories(): InvoiceIntakeRepositories {
  const documents = new Map<string, DocumentRecord>();
  const invoices = new Map<string, InvoiceRecord>();
  const manualReviewTasks = new Map<string, ManualReviewTaskRecord>();
  const auditEvents = new Map<string, AuditEventRecord>();

  const clone = <T>(value: T): T => structuredClone(value);

  return {
    async saveDocument(record) {
      documents.set(record._id, clone(record));
      return clone(record);
    },
    async getDocument(id) {
      return documents.has(id) ? clone(documents.get(id)!) : null;
    },
    async saveInvoice(record) {
      invoices.set(record._id, clone(record));
      return clone(record);
    },
    async getInvoice(id) {
      return invoices.has(id) ? clone(invoices.get(id)!) : null;
    },
    async createManualReviewTask(record) {
      manualReviewTasks.set(record._id, clone(record));
      return clone(record);
    },
    async getManualReviewTask(id) {
      return manualReviewTasks.has(id) ? clone(manualReviewTasks.get(id)!) : null;
    },
    async addAuditEvent(record) {
      const stored = clone(record);

      auditEvents.set(stored._id, clone(stored));
      return clone(stored);
    },
    async listAuditEventsByUpload(uploadId) {
      return Array.from(auditEvents.values())
        .filter((event) => event.uploadId === uploadId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map(clone);
    }
  };
}
