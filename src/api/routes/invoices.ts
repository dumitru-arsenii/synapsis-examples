import { Router } from "express";
import { asyncRoute } from "../middleware/async-route.js";
import type { InvoiceIntakeRepositories } from "../../db/repositories.js";

export function createInvoicesRouter(repositories: Pick<InvoiceIntakeRepositories, "getInvoice">) {
  const router = Router();

  router.get(
    "/invoices/:id",
    asyncRoute(async (request, response) => {
      const invoiceId = typeof request.params.id === "string" ? request.params.id : undefined;

      if (!invoiceId) {
        response.status(400).json({
          error: "Invoice id is required."
        });
        return;
      }

      const invoice = await repositories.getInvoice(invoiceId);

      if (!invoice) {
        response.status(404).json({
          error: "Invoice not found."
        });
        return;
      }

      response.json(invoice);
    })
  );

  return router;
}
