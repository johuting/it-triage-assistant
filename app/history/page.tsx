'use client';

import { useEffect, useState } from 'react';
import PriorityBadge from '@/components/triage/PriorityBadge';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import type { Priority, Category } from '@/types/triage';
import { ArrowLeft, Database } from 'lucide-react';
import Link from 'next/link';

interface TicketRecord {
  id: string;
  created_at: string;
  priority: Priority;
  category: Category;
  subcategory: string;
  summary: string;
  impact_assessment: string;
  resolution_steps: string[];
  estimated_resolution_time: string;
  requires_escalation: boolean;
  escalation_reason: string | null;
  assigned_tier: string;
}

export default function HistoryPage() {
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    fetch('/api/tickets')
      .then((res) => res.json())
      .then((data) => {
        setTickets(data.tickets || []);
        setEnabled(data.enabled !== false);
      })
      .catch(() => setEnabled(false))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Ticket History
        </h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner className="h-6 w-6" />
        </div>
      ) : !enabled ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800/50">
          <Database className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          <h2 className="text-lg font-medium text-slate-700 dark:text-slate-300">
            Supabase not configured
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to
            your .env.local to enable ticket history.
          </p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800/50">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No tickets triaged yet. Submit your first ticket to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={ticket.priority} />
                    <span className="text-xs text-slate-400">
                      {new Date(ticket.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                    {ticket.summary}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {ticket.category} &mdash; {ticket.subcategory} &middot;{' '}
                    {ticket.assigned_tier} &middot; Est:{' '}
                    {ticket.estimated_resolution_time}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
