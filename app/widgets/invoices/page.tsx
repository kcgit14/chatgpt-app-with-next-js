"use client";

import { InvoiceListWidget } from "@/app/components/InvoiceListWidget";
import { useWidgetProps } from "@/app/hooks";

const fallbackData = {
  contactName: "Acme Corp",
  totalInvoices: 8,
  totalAmount: 25000,
  paidAmount: 18000,
  outstandingAmount: 7000,
  invoices: [
    {
      invoiceNumber: "INV-2024-001",
      date: "2024-01-15",
      dueDate: "2024-02-15",
      amount: 5000,
      status: "Paid",
    },
    {
      invoiceNumber: "INV-2024-002",
      date: "2024-01-20",
      dueDate: "2024-02-20",
      amount: 3500,
      status: "Overdue",
    },
    {
      invoiceNumber: "INV-2024-003",
      date: "2024-01-25",
      dueDate: "2024-02-25",
      amount: 3500,
      status: "Outstanding",
    },
  ],
};

export default function InvoiceListWidgetPage() {
  const toolOutput = useWidgetProps<any>();
  const data = toolOutput?.result?.structuredContent ?? toolOutput ?? fallbackData;

  return <InvoiceListWidget data={data} />;
}
