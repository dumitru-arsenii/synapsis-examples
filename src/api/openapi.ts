export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Synapsis Invoice Intake Example API",
    version: "1.0.0",
    description:
      "An Express + Redis + MongoDB demo showing how Synapsis neurons, actions, and pathways process submitted documents end-to-end."
  },
  servers: [
    {
      url: "http://localhost:3000"
    }
  ],
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        responses: {
          "200": {
            description: "Health status"
          }
        }
      }
    },
    "/uploads": {
      post: {
        summary: "Submit a file and receive the final workflow result",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["file"],
                properties: {
                  file: {
                    type: "string",
                    format: "binary"
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Processed document result",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ProcessedDocumentResponse"
                }
              }
            }
          }
        }
      }
    },
    "/documents/{id}": {
      get: {
        summary: "Get stored raw document metadata",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: {
              type: "string"
            }
          }
        ],
        responses: {
          "200": {
            description: "Document record"
          }
        }
      }
    },
    "/invoices/{id}": {
      get: {
        summary: "Get a normalized invoice record",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: {
              type: "string"
            }
          }
        ],
        responses: {
          "200": {
            description: "Invoice record"
          }
        }
      }
    }
  },
  components: {
    schemas: {
      ProcessedDocumentResponse: {
        type: "object",
        required: ["finalStatus", "documentType", "reasons"],
        properties: {
          finalStatus: {
            type: "string"
          },
          documentType: {
            type: "string"
          },
          reasons: {
            type: "array",
            items: {
              type: "string"
            }
          },
          documentId: {
            type: "string"
          },
          invoiceId: {
            type: "string"
          },
          manualReviewTaskId: {
            type: "string"
          },
          summary: {
            type: "string"
          }
        }
      },
      InvoiceRecord: {
        type: "object",
        properties: {
          _id: {
            type: "string"
          },
          supplierName: {
            type: "string"
          },
          invoiceNumber: {
            type: "string"
          },
          invoiceDate: {
            type: "string"
          },
          dueDate: {
            type: "string"
          },
          currency: {
            type: "string"
          },
          subtotal: {
            type: "number"
          },
          vatAmount: {
            type: "number"
          },
          total: {
            type: "number"
          },
          reviewStatus: {
            type: "string"
          },
          riskLevel: {
            type: "string"
          }
        }
      }
    }
  }
} as const;
