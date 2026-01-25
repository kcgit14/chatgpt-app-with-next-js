"use client";

import Link from "next/link";
import { useIsChatGptApp } from "./hooks";

export default function Home() {
  const isChatGptApp = useIsChatGptApp();

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center p-8 pb-20 gap-10 sm:p-20">
      <main className="flex flex-col gap-6 row-start-2 items-center sm:items-start max-w-3xl">
        {!isChatGptApp && (
          <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg px-4 py-3 w-full">
            <p className="text-sm text-blue-900 dark:text-blue-100 font-medium">
              This page is best viewed inside ChatGPT with tool output.
            </p>
          </div>
        )}

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
          Xero ChatGPT Prototype
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          This app exposes Xero financial widgets via MCP tools.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link className="underline" href="/widgets/profit-loss" prefetch={false}>
            Profit &amp; Loss widget
          </Link>
          <Link className="underline" href="/widgets/ar-summary" prefetch={false}>
            AR Summary widget
          </Link>
          <Link className="underline" href="/widgets/invoices" prefetch={false}>
            Invoice List widget
          </Link>
        </div>
      </main>
    </div>
  );
}
