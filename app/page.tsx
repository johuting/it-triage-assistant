'use client';

import { useState, useCallback } from 'react';
import TicketForm, { type TicketFormData } from '@/components/triage/TicketForm';
import TriageResult from '@/components/triage/TriageResult';
import AnalyticsBar from '@/components/triage/AnalyticsBar';
import PriorityBadge from '@/components/triage/PriorityBadge';
import type { TriageOutput } from '@/types/triage';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

export default function Home() {
  const [result, setResult] = useState<TriageOutput | null>(null);
  const [history, setHistory] = useState<TriageOutput[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleSubmit = useCallback(async (data: TicketFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Triage failed');
      }

      const triageResult: TriageOutput = await res.json();
      setResult(triageResult);
      setHistory((prev) => [triageResult, ...prev].slice(0, 10));

      // Save to Supabase if configured (fire and forget)
      fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(triageResult),
      }).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Hero */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          IT Ticket Triage
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Describe any IT issue &mdash; get instant priority classification,
          resolution steps, and a formatted ticket ready to paste.
        </p>
      </div>

      {/* Analytics */}
      {history.length > 0 && (
        <div className="mb-6">
          <AnalyticsBar tickets={history} />
        </div>
      )}

      {/* Form Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
        <TicketForm onSubmit={handleSubmit} isLoading={isLoading} />
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400"
          >
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result */}
      {result && (
        <div className="mt-6">
          <TriageResult result={result} />
        </div>
      )}

      {/* Session History */}
      {history.length > 1 && (
        <div className="mt-8">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <span>Session History ({history.length} tickets)</span>
            {showHistory ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-2 space-y-2">
                  {history.slice(1).map((ticket) => (
                    <button
                      key={ticket.id}
                      onClick={() => setResult(ticket)}
                      className="flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800"
                    >
                      <PriorityBadge priority={ticket.priority} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                          {ticket.summary}
                        </p>
                        <p className="text-xs text-slate-400">
                          {ticket.category} &middot;{' '}
                          {new Date(ticket.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
