'use client';

import Link from 'next/link';
import { Wrench, History } from 'lucide-react';
import ThemeToggle from '@/components/shared/ThemeToggle';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-slate-900 dark:text-white">
          <Wrench className="h-5 w-5 text-teal-600" />
          TechTriage AI
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/history"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <History className="h-4 w-4" />
            History
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
