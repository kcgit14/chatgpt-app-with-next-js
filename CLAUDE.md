# CLAUDE.md — AI Assistant Guide

This file provides context for AI assistants (Claude, Copilot, etc.) working in this repository.

## Project Overview

This is a **Next.js 15 application** that integrates with the **OpenAI Apps SDK** via the **Model Context Protocol (MCP)**. It serves as a Xero financial widgets prototype — exposing mock financial data through ChatGPT-compatible MCP tools that render as interactive widgets inside ChatGPT.

**Key technologies:**
- Next.js 15 (App Router, Turbopack)
- React 19
- TypeScript (strict mode)
- Tailwind CSS 4
- `@modelcontextprotocol/sdk` + `mcp-handler`
- Zod (input validation for MCP tools)
- Deployed on Vercel

---

## Repository Structure

```
/
├── app/
│   ├── components/           # Presentational widget components
│   │   ├── ProfitLossWidget.tsx
│   │   ├── ARSummaryWidget.tsx
│   │   └── InvoiceListWidget.tsx
│   ├── hooks/                # Custom React hooks for ChatGPT SDK
│   │   ├── index.ts          # Re-exports all hooks
│   │   ├── types.ts          # Global types (Window.openai, OpenAIGlobals)
│   │   ├── use-call-tool.ts
│   │   ├── use-send-message.ts
│   │   ├── use-display-mode.ts
│   │   ├── use-widget-props.ts
│   │   ├── use-widget-state.ts
│   │   ├── use-openai-global.ts
│   │   ├── use-is-chatgpt-app.ts
│   │   ├── use-max-height.ts
│   │   ├── use-open-external.ts
│   │   └── use-request-display-mode.ts
│   ├── widgets/              # Widget page routes (rendered in ChatGPT iframes)
│   │   ├── profit-loss/page.tsx
│   │   ├── ar-summary/page.tsx
│   │   └── invoices/page.tsx
│   ├── custom-page/page.tsx  # Demo navigation page
│   ├── mcp/route.ts          # MCP server endpoint (registers tools & resources)
│   ├── layout.tsx            # Root layout — includes SDK bootstrap
│   ├── page.tsx              # Homepage
│   └── globals.css           # Tailwind global styles
├── baseUrl.ts                # Environment-aware base URL (local / Vercel)
├── middleware.ts             # CORS middleware for iframe/RSC compatibility
├── next.config.ts            # Next.js config (sets assetPrefix)
├── tsconfig.json
├── package.json
└── README.md
```

---

## Development Workflow

### Prerequisites

- Node.js (LTS)
- pnpm (specified as `pnpm@10.14.0` in `package.json`)

### Commands

```bash
pnpm install          # Install dependencies
pnpm dev              # Start dev server at http://localhost:3000 (Turbopack)
pnpm build            # Production build (Turbopack)
pnpm start            # Start production server
```

> There is no test runner configured. This is a prototype — no Jest/Vitest.

### Environment Variables

No `.env` file is required locally. For Vercel deployments the following are injected automatically:

| Variable | Purpose |
|---|---|
| `NODE_ENV` | `"development"` or `"production"` |
| `VERCEL_ENV` | `"production"` for prod, unset otherwise |
| `VERCEL_PROJECT_PRODUCTION_URL` | Production domain |
| `VERCEL_BRANCH_URL` | Preview branch domain |
| `VERCEL_URL` | Fallback Vercel URL |

All financial data is **mocked** — no real Xero API credentials are needed.

---

## Architecture

### How It Works (End-to-End)

1. ChatGPT fetches the MCP manifest from `GET /mcp`.
2. ChatGPT calls an MCP **tool** (e.g., `get_revenue_profit`) when the user asks a financial question.
3. The tool returns mock data **plus** OpenAI metadata pointing to an MCP **resource** URI.
4. ChatGPT loads the resource, which fetches the corresponding Next.js widget page (`/widgets/profit-loss`).
5. The widget page renders inside a ChatGPT **iframe**; hooks read `window.openai.toolOutput` to display the data.

### MCP Server (`app/mcp/route.ts`)

The MCP server registers three tools and three widget resources:

| Tool | Resource Widget Page |
|---|---|
| `get_revenue_profit` | `/widgets/profit-loss` |
| `get_accounts_receivable` | `/widgets/ar-summary` |
| `get_contact_invoices` | `/widgets/invoices` |

**Tool registration pattern:**
```typescript
server.registerTool(
  "tool_name",
  {
    title: "...",
    description: "...",
    inputSchema: { param: z.string() },  // Zod schema
    _meta: {
      "openai/outputTemplate": "...",
      "openai/toolInvocation/invoking": "Loading...",
      "openai/toolInvocation/invoked": "Done",
      "openai/widgetAccessible": true,
      "openai/resultCanProduceWidget": true,
    },
  },
  async (inputs) => ({
    content: [{ type: "text", text: JSON.stringify(data) }],
    structuredContent: data,
    _meta: { ... },
  })
);
```

**Resource registration pattern:**
```typescript
server.registerResource(
  "resource-id",
  "ui://widget/resource-name.html",
  {
    title: "...",
    description: "...",
    mimeType: "text/html+skybridge",   // Required MIME type for ChatGPT widgets
    _meta: { "openai/widgetAccessible": true },
  },
  async (uri) => {
    const html = await fetch(`${WIDGET_DOMAIN}/widgets/...`).then(r => r.text());
    return { contents: [{ uri: uri.href, mimeType: WIDGET_MIME, text: html }] };
  }
);
```

### SDK Bootstrap (`app/layout.tsx`)

The root layout includes `<NextChatSDKBootstrap>`, a client component that patches browser APIs so the app works inside ChatGPT's iframe:

- Sets `<base href>` to the app's `baseURL` so relative asset paths resolve correctly.
- Injects `window.innerBaseUrl` and `window.__isChatGptApp`.
- Patches `history.pushState/replaceState` to prevent iframe navigation issues.
- Patches `window.fetch` to rewrite relative URLs to absolute for CORS.
- Uses `MutationObserver` to block ChatGPT from modifying `<html>` attributes.
- Patches `<a>` link clicks to use `window.openai.openExternal()`.

### CORS Middleware (`middleware.ts`)

Required so Next.js RSC preflight requests succeed when loaded inside ChatGPT's iframe. Handles OPTIONS requests and adds `Access-Control-Allow-Origin: *` headers.

### Asset Prefix (`next.config.ts`)

```typescript
const nextConfig: NextConfig = { assetPrefix: baseURL };
```

This ensures Next.js emits absolute URLs for JS/CSS chunks, which is required when pages are rendered inside iframes on a different origin.

---

## Key Conventions

### File & Component Patterns

- **"use client"** directive is required on all widget pages and components that use hooks.
- Presentational components are **named exports** in `app/components/`.
- Page components are **default exports** in their route directories.
- Hooks follow the `use*` naming convention and live in `app/hooks/`.

### TypeScript

- Strict mode is enabled — avoid `any`, use proper interfaces.
- Global ChatGPT types are declared in `app/hooks/types.ts` via `declare global { interface Window { openai: ... } }`.
- Component prop interfaces are defined inline in the same file as the component.

### Hooks

All hooks in `app/hooks/` are thin wrappers over `window.openai` globals. They use `useSyncExternalStore` (via a custom `SetGlobalsEvent` event) for reactivity:

```typescript
// Subscribe to a ChatGPT global
const theme = useOpenAIGlobal("theme");

// Get tool output typed as your data shape
const data = useWidgetProps<ProfitLossData>();

// Persist widget state across sessions
const [state, setState] = useWidgetState<MyState>();

// Call an MCP tool programmatically
const callTool = useCallTool();
await callTool("get_revenue_profit", {});
```

Always check `useIsChatGptApp()` before using `window.openai` APIs directly — the app also runs standalone (outside ChatGPT).

### Styling

- Tailwind CSS 4 is used for utility classes.
- Widget components use **inline styles** (not Tailwind) for fine-grained control inside the ChatGPT iframe.
- Page-level layouts use Tailwind utilities.
- Color conventions in widgets: Blue = revenue, Red = expenses, Green = profit, Orange = overdue.
- Dark mode is handled via `@media (prefers-color-scheme: dark)` in `globals.css`.

### Data & Mocking

All financial data returned by MCP tools is **hardcoded mock data**. There is no real Xero API integration. When adding new tools:
1. Define a mock data object.
2. Register the tool with a Zod input schema and OpenAI metadata.
3. Register a corresponding resource pointing to a new widget page.
4. Create the widget page in `app/widgets/<name>/page.tsx`.
5. Create the widget component in `app/components/<Name>Widget.tsx`.

---

## Adding a New Widget (Step-by-Step)

1. **Create the component** in `app/components/MyWidget.tsx`:
   - Named export, typed props interface, inline styles.

2. **Create the widget page** in `app/widgets/my-widget/page.tsx`:
   - `"use client"`, default export.
   - Use `useWidgetProps<MyData>()` for live data.
   - Provide fallback mock data for standalone testing.

3. **Register the MCP tool** in `app/mcp/route.ts`:
   - Use a Zod input schema.
   - Return `structuredContent` + OpenAI metadata including `templateUri`.

4. **Register the MCP resource** in `app/mcp/route.ts`:
   - Fetch the widget page HTML from `WIDGET_DOMAIN`.
   - Use `mimeType: "text/html+skybridge"`.

5. **Test locally** by visiting `http://localhost:3000/widgets/my-widget`.

---

## Deployment

The app is deployed on **Vercel**. The `baseUrl.ts` helper auto-resolves the correct URL at build time:

- Local dev: `http://localhost:3000`
- Vercel production: `https://<VERCEL_PROJECT_PRODUCTION_URL>`
- Vercel preview: `https://<VERCEL_BRANCH_URL>`

`WIDGET_DOMAIN` in `app/mcp/route.ts` is currently hardcoded to the production Vercel URL. Update this constant when deploying to a new domain.

---

## Important Notes for AI Assistants

- **Do not add a real Xero API integration** unless explicitly asked — all data is intentionally mocked.
- **Do not remove `suppressHydrationWarning`** from the root `<html>` element — ChatGPT modifies the DOM before React hydrates, causing false hydration warnings.
- **Do not change `assetPrefix`** in `next.config.ts` — it is required for iframe asset loading.
- **Do not remove the CORS middleware** — Next.js RSC requests will fail inside ChatGPT's iframe without it.
- **Do not add client-side routing** (`next/navigation` push) inside widget pages — ChatGPT's iframe does not support page navigation.
- When adding hooks, follow the `useSyncExternalStore` + `SetGlobalsEvent` pattern from existing hooks — do not use `useState` + `useEffect` for ChatGPT global subscriptions.
