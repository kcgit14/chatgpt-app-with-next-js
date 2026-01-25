import React from "react";

interface Contact {
  name: string;
  amount: number;
  daysOverdue: number;
}

interface ARSummaryData {
  totalOutstanding: number;
  overdueAmount: number;
  currentAmount: number;
  averageDaysOverdue: number;
  contacts: Contact[];
}

interface ARSummaryWidgetProps {
  data: ARSummaryData;
}

export const ARSummaryWidget: React.FC<ARSummaryWidgetProps> = ({ data }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "20px",
        backgroundColor: "#ffffff",
        borderRadius: "8px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        maxWidth: "600px",
      }}
    >
      <h2 style={{ margin: "0 0 20px 0", fontSize: "20px", color: "#333" }}>
        Accounts Receivable Summary
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" }}>
        <div
          style={{
            padding: "16px",
            backgroundColor: "#fef3c7",
            borderRadius: "6px",
            border: "1px solid #f59e0b",
          }}
        >
          <div style={{ fontSize: "14px", color: "#92400e", marginBottom: "4px" }}>
            Total Outstanding
          </div>
          <div style={{ fontSize: "24px", fontWeight: "bold", color: "#78350f" }}>
            {formatCurrency(data.totalOutstanding)}
          </div>
        </div>

        <div
          style={{
            padding: "16px",
            backgroundColor: "#fee2e2",
            borderRadius: "6px",
            border: "1px solid #ef4444",
          }}
        >
          <div style={{ fontSize: "14px", color: "#991b1b", marginBottom: "4px" }}>
            Overdue Amount
          </div>
          <div style={{ fontSize: "24px", fontWeight: "bold", color: "#7f1d1d" }}>
            {formatCurrency(data.overdueAmount)}
          </div>
        </div>

        <div
          style={{
            padding: "16px",
            backgroundColor: "#e0f2fe",
            borderRadius: "6px",
            border: "1px solid #0ea5e9",
          }}
        >
          <div style={{ fontSize: "14px", color: "#0c4a6e", marginBottom: "4px" }}>
            Current Amount
          </div>
          <div style={{ fontSize: "24px", fontWeight: "bold", color: "#0c4a6e" }}>
            {formatCurrency(data.currentAmount)}
          </div>
        </div>

        <div
          style={{
            padding: "16px",
            backgroundColor: "#f3f4f6",
            borderRadius: "6px",
            border: "1px solid #9ca3af",
          }}
        >
          <div style={{ fontSize: "14px", color: "#374151", marginBottom: "4px" }}>
            Avg Days Overdue
          </div>
          <div style={{ fontSize: "24px", fontWeight: "bold", color: "#1f2937" }}>
            {data.averageDaysOverdue} days
          </div>
        </div>
      </div>

      <h3 style={{ margin: "0 0 12px 0", fontSize: "16px", color: "#333" }}>
        Top Contacts
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {data.contacts.map((contact, index) => (
          <div
            key={index}
            style={{
              padding: "12px",
              backgroundColor: "#f9fafb",
              borderRadius: "6px",
              border: "1px solid #e5e7eb",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: "600", color: "#111827", marginBottom: "4px" }}>
                {contact.name}
              </div>
              <div style={{ fontSize: "14px", color: contact.daysOverdue > 0 ? "#dc2626" : "#059669" }}>
                {contact.daysOverdue > 0 ? `${contact.daysOverdue} days overdue` : "Current"}
              </div>
            </div>
            <div style={{ fontSize: "18px", fontWeight: "bold", color: "#111827" }}>
              {formatCurrency(contact.amount)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
