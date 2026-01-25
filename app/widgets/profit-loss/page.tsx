"use client";

import { ProfitLossWidget } from "@/app/components/ProfitLossWidget";
import { useWidgetProps } from "@/app/hooks";

const fallbackData = {
  totalRevenue: 125000,
  totalExpenses: 85000,
  netProfit: 40000,
  profitMargin: 32,
  period: "Last 30 days",
};

export default function ProfitLossWidgetPage() {
  const toolOutput = useWidgetProps<any>();
  const data = toolOutput?.result?.structuredContent ?? toolOutput ?? fallbackData;

  return <ProfitLossWidget data={data} />;
}
