import { baseURL } from "@/baseUrl";
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";

// ✅ CORRECT: We keep the official Skybridge MIME type
const WIDGET_MIME = "text/html+skybridge"; 
const WIDGET_DOMAIN = "https://chatgpt-app-with-next-js-one-murex.vercel.app";

// ... (Your mock data - unchanged) ...
const mockRevenueProfit = {
  totalRevenue: 125000,
  totalExpenses: 85000,
  netProfit: 40000,
  profitMargin: 32,
  period: "Last 30 days",
};

const mockAccountsReceivable = {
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

const mockContactInvoices = (contactName: string) => ({
  contactName,
  totalInvoices: 8,
  totalAmount: 25000,
  paidAmount: 18000,
  outstandingAmount: 7000,
  invoices: [
    { invoiceNumber: "INV-2024-001", date: "2024-01-15", dueDate: "2024-02-15", amount: 5000, status: "Paid" },
    { invoiceNumber: "INV-2024-002", date: "2024-01-20", dueDate: "2024-02-20", amount: 3500, status: "Overdue" },
    { invoiceNumber: "INV-2024-003", date: "2024-01-25", dueDate: "2024-02-25", amount: 3500, status: "Outstanding" },
  ],
});

// Helper to fetch the Next.js page content
const getAppsSdkCompatibleHtml = async (baseUrl: string, path: string) => {
  // Add a timestamp to prevent caching old versions
  const result = await fetch(`${baseUrl}${path}?t=${Date.now()}`);
  return await result.text();
};

type XeroWidget = {
  id: string;
  title: string;
  templateUri: string;
  invoking: string;
  invoked: string;
  description: string;
  widgetPath: string;
};

function widgetMeta(widget: XeroWidget) {
  return {
    "openai/outputTemplate": widget.templateUri,
    "openai/toolInvocation/invoking": widget.invoking,
    "openai/toolInvocation/invoked": widget.invoked,
    "openai/widgetAccessible": false,
    "openai/resultCanProduceWidget": true,
  } as const;
}

const handler = createMcpHandler(async (server) => {
  const profitLossWidget: XeroWidget = {
    id: "get_revenue_profit",
    title: "Revenue & Profit",
    templateUri: "ui://widget/xero-profit-loss.html",
    invoking: "Fetching revenue & profit",
    invoked: "Revenue & profit ready",
    description: "Revenue and profit summary for the last 30 days.",
    widgetPath: "/widgets/profit-loss",
  };

  const arSummaryWidget: XeroWidget = {
    id: "get_accounts_receivable",
    title: "Accounts Receivable",
    templateUri: "ui://widget/xero-ar-summary.html",
    invoking: "Fetching accounts receivable",
    invoked: "Accounts receivable ready",
    description: "Accounts receivable summary.",
    widgetPath: "/widgets/ar-summary",
  };

  const invoiceListWidget: XeroWidget = {
    id: "get_contact_invoices",
    title: "Contact Invoices",
    templateUri: "ui://widget/xero-invoice-list.html",
    invoking: "Fetching invoices",
    invoked: "Invoices ready",
    description: "Invoice details for a contact.",
    widgetPath: "/widgets/invoices",
  };

  // Fetch the HTML from your Next.js pages
  const [profitLossHtml, arSummaryHtml, invoiceListHtml] = await Promise.all([
    getAppsSdkCompatibleHtml(baseURL, profitLossWidget.widgetPath),
    getAppsSdkCompatibleHtml(baseURL, arSummaryWidget.widgetPath),
    getAppsSdkCompatibleHtml(baseURL, invoiceListWidget.widgetPath),
  ]);

  // --- REGISTER RESOURCES ---

  server.registerResource(
    "profit-loss-widget",
    profitLossWidget.templateUri,
    {
      title: profitLossWidget.title,
      description: profitLossWidget.description,
      mimeType: WIDGET_MIME,
      _meta: {
        "openai/widgetDescription": profitLossWidget.description,
        "openai/widgetPrefersBorder": true,
      },
    },
    async (uri) => ({
      contents: [{
        uri: uri.href,
        mimeType: WIDGET_MIME,
        // ✅ CRITICAL FIX: We do NOT add `<html>` tags here. 
        // `profitLossHtml` is already a full HTML document from Next.js.
        text: profitLossHtml, 
        _meta: {
          "openai/widgetDescription": profitLossWidget.description,
          "openai/widgetPrefersBorder": true,
          "openai/widgetDomain": WIDGET_DOMAIN,
        },
      }],
    })
  );

  server.registerResource(
    "ar-summary-widget",
    arSummaryWidget.templateUri,
    {
      title: arSummaryWidget.title,
      description: arSummaryWidget.description,
      mimeType: WIDGET_MIME,
      _meta: {
        "openai/widgetDescription": arSummaryWidget.description,
        "openai/widgetPrefersBorder": true,
      },
    },
    async (uri) => ({
      contents: [{
        uri: uri.href,
        mimeType: WIDGET_MIME,
        text: arSummaryHtml, // ✅ Correctly passing raw HTML
        _meta: {
          "openai/widgetDescription": arSummaryWidget.description,
          "openai/widgetPrefersBorder": true,
          "openai/widgetDomain": WIDGET_DOMAIN,
        },
      }],
    })
  );

  server.registerResource(
    "invoice-list-widget",
    invoiceListWidget.templateUri,
    {
      title: invoiceListWidget.title,
      description: invoiceListWidget.description,
      mimeType: WIDGET_MIME,
      _meta: {
        "openai/widgetDescription": invoiceListWidget.description,
        "openai/widgetPrefersBorder": true,
      },
    },
    async (uri) => ({
      contents: [{
        uri: uri.href,
        mimeType: WIDGET_MIME,
        text: invoiceListHtml, // ✅ Correctly passing raw HTML
        _meta: {
          "openai/widgetDescription": invoiceListWidget.description,
          "openai/widgetPrefersBorder": true,
          "openai/widgetDomain": WIDGET_DOMAIN,
        },
      }],
    })
  );

  // --- REGISTER TOOLS ---

  server.registerTool(
    "get_revenue_profit",
    {
      title: "Revenue & Profit",
      description: "Get revenue and profit summary for the last 30 days.",
      inputSchema: {},
      _meta: widgetMeta(profitLossWidget),
    },
    async () => ({
      content: [{ type: "text", text: JSON.stringify(mockRevenueProfit, null, 2) }],
      structuredContent: mockRevenueProfit,
      _meta: widgetMeta(profitLossWidget),
    })
  );

  server.registerTool(
    "get_accounts_receivable",
    {
      title: "Accounts Receivable",
      description: "Get accounts receivable summary.",
      inputSchema: {},
      _meta: widgetMeta(arSummaryWidget),
    },
    async () => ({
      content: [{ type: "text", text: JSON.stringify(mockAccountsReceivable, null, 2) }],
      structuredContent: mockAccountsReceivable,
      _meta: widgetMeta(arSummaryWidget),
    })
  );

  server.registerTool(
    "get_contact_invoices",
    {
      title: "Contact Invoices",
      description: "Get invoice details for a contact.",
      inputSchema: {
        contactName: z.string().min(1),
      },
      _meta: widgetMeta(invoiceListWidget),
    },
    async ({ contactName }) => {
      const invoiceData = mockContactInvoices(contactName);
      return {
        content: [{ type: "text", text: JSON.stringify(invoiceData, null, 2) }],
        structuredContent: invoiceData,
        _meta: widgetMeta(invoiceListWidget),
      };
    }
  );
});

export const GET = handler;
export const POST = handler;

// Force update v2