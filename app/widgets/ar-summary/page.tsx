"use client";

import { ARSummaryWidget } from "@/app/components/ARSummaryWidget";
import { useWidgetProps } from "@/app/hooks";

const fallbackData = {
  totalOutstanding: 45000,
  overdueAmount: 12000,
  currentAmount: 33000,
  averageDaysOverdue: 18,
  contacts: [
    { name: "Acme Corp", amount: 15000, daysOverdue: 5 },
    { name: "TechStart Inc", amount: 8000, daysOverdue: 30 },
    { name: "Global Services", amount: 22000, daysOverdue: 0 },
  ],
};

export default function ARSummaryWidgetPage() {
  const toolOutput = useWidgetProps<any>();
  const data = toolOutput?.result?.structuredContent ?? toolOutput ?? fallbackData;

  return <ARSummaryWidget data={data} />;
}
