import React from "react";

interface ProfitLossData {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  period: string;
}

interface ProfitLossWidgetProps {
  data: ProfitLossData;
}

export const ProfitLossWidget: React.FC<ProfitLossWidgetProps> = ({ data }) => {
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
        maxWidth: "500px",
      }}
    >
      <h2 style={{ margin: "0 0 8px 0", fontSize: "20px", color: "#333" }}>
        Revenue & Profit Summary
      </h2>
      <p style={{ margin: "0 0 20px 0", fontSize: "14px", color: "#666" }}>
        {data.period}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div
          style={{
            padding: "16px",
            backgroundColor: "#f0f9ff",
            borderRadius: "6px",
            border: "1px solid #0ea5e9",
          }}
        >
          <div style={{ fontSize: "14px", color: "#0369a1", marginBottom: "4px" }}>
            Total Revenue
          </div>
          <div style={{ fontSize: "28px", fontWeight: "bold", color: "#0c4a6e" }}>
            {formatCurrency(data.totalRevenue)}
          </div>
        </div>

        <div
          style={{
            padding: "16px",
            backgroundColor: "#fef2f2",
            borderRadius: "6px",
            border: "1px solid #f87171",
          }}
        >
          <div style={{ fontSize: "14px", color: "#991b1b", marginBottom: "4px" }}>
            Total Expenses
          </div>
          <div style={{ fontSize: "28px", fontWeight: "bold", color: "#7f1d1d" }}>
            {formatCurrency(data.totalExpenses)}
          </div>
        </div>

        <div
          style={{
            padding: "16px",
            backgroundColor: "#f0fdf4",
            borderRadius: "6px",
            border: "1px solid #22c55e",
          }}
        >
          <div style={{ fontSize: "14px", color: "#15803d", marginBottom: "4px" }}>
            Net Profit
          </div>
          <div style={{ fontSize: "28px", fontWeight: "bold", color: "#14532d" }}>
            {formatCurrency(data.netProfit)}
          </div>
          <div style={{ fontSize: "14px", color: "#15803d", marginTop: "4px" }}>
            Profit Margin: {data.profitMargin}%
          </div>
        </div>
      </div>
    </div>
  );
};
