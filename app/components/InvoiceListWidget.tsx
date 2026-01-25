import React from "react";

interface Invoice {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  amount: number;
  status: string;
}

interface InvoiceListData {
  contactName: string;
  totalInvoices: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  invoices: Invoice[];
}

interface InvoiceListWidgetProps {
  data: InvoiceListData;
}

export const InvoiceListWidget: React.FC<InvoiceListWidgetProps> = ({ data }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return { bg: "#dcfce7", border: "#16a34a", text: "#14532d" };
      case "overdue":
        return { bg: "#fee2e2", border: "#dc2626", text: "#7f1d1d" };
      case "outstanding":
        return { bg: "#fef3c7", border: "#f59e0b", text: "#78350f" };
      default:
        return { bg: "#f3f4f6", border: "#9ca3af", text: "#374151" };
    }
  };

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "20px",
        backgroundColor: "#ffffff",
        borderRadius: "8px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        maxWidth: "700px",
      }}
    >
      <h2 style={{ margin: "0 0 8px 0", fontSize: "20px", color: "#333" }}>
        Invoices for {data.contactName}
      </h2>
      <p style={{ margin: "0 0 20px 0", fontSize: "14px", color: "#666" }}>
        {data.totalInvoices} invoices • {formatCurrency(data.totalAmount)} total
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "24px" }}>
        <div
          style={{
            padding: "12px",
            backgroundColor: "#f0fdf4",
            borderRadius: "6px",
            border: "1px solid #22c55e",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "12px", color: "#15803d", marginBottom: "4px" }}>
            Paid
          </div>
          <div style={{ fontSize: "20px", fontWeight: "bold", color: "#14532d" }}>
            {formatCurrency(data.paidAmount)}
          </div>
        </div>

        <div
          style={{
            padding: "12px",
            backgroundColor: "#fef3c7",
            borderRadius: "6px",
            border: "1px solid #f59e0b",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "12px", color: "#92400e", marginBottom: "4px" }}>
            Outstanding
          </div>
          <div style={{ fontSize: "20px", fontWeight: "bold", color: "#78350f" }}>
            {formatCurrency(data.outstandingAmount)}
          </div>
        </div>

        <div
          style={{
            padding: "12px",
            backgroundColor: "#e0f2fe",
            borderRadius: "6px",
            border: "1px solid #0ea5e9",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "12px", color: "#0c4a6e", marginBottom: "4px" }}>
            Total
          </div>
          <div style={{ fontSize: "20px", fontWeight: "bold", color: "#0c4a6e" }}>
            {formatCurrency(data.totalAmount)}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {data.invoices.map((invoice, index) => {
          const statusColor = getStatusColor(invoice.status);
          return (
            <div
              key={index}
              style={{
                padding: "16px",
                backgroundColor: "#f9fafb",
                borderRadius: "6px",
                border: "1px solid #e5e7eb",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "8px" }}>
                <div>
                  <div style={{ fontWeight: "600", color: "#111827", fontSize: "16px", marginBottom: "4px" }}>
                    {invoice.invoiceNumber}
                  </div>
                  <div style={{ fontSize: "14px", color: "#6b7280" }}>
                    Issued: {formatDate(invoice.date)} • Due: {formatDate(invoice.dueDate)}
                  </div>
                </div>
                <div style={{ fontSize: "18px", fontWeight: "bold", color: "#111827" }}>
                  {formatCurrency(invoice.amount)}
                </div>
              </div>
              <div
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  backgroundColor: statusColor.bg,
                  border: `1px solid ${statusColor.border}`,
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: statusColor.text,
                }}
              >
                {invoice.status}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
