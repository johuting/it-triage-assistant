'use client';

import { motion } from 'framer-motion';
import type { TriageOutput } from '@/types/triage';
import PriorityBadge from './PriorityBadge';
import ResolutionSteps from './ResolutionSteps';
import TicketExport from './TicketExport';
import {
  AlertTriangle,
  Tag,
  FileText,
  Clock,
  Users,
} from 'lucide-react';

export default function TriageResult({ result }: { result: TriageOutput }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800/50"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <PriorityBadge priority={result.priority} />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {result.priorityRationale}
          </p>
        </div>
        <div className="text-right text-xs text-slate-400">
          {new Date(result.timestamp).toLocaleString()}
        </div>
      </div>

      {/* Category & Subcategory */}
      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-300">
          <Tag className="h-3 w-3" />
          {result.category}
        </span>
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-400">
          {result.subcategory}
        </span>
      </div>

      {/* Summary */}
      <div>
        <div className="mb-1 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <FileText className="h-3.5 w-3.5" />
          Summary
        </div>
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {result.summary}
        </p>
      </div>

      {/* Impact Assessment */}
      <div>
        <div className="mb-1 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Users className="h-3.5 w-3.5" />
          Impact Assessment
        </div>
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {result.impactAssessment}
        </p>
      </div>

      {/* Resolution Steps */}
      <ResolutionSteps steps={result.resolutionSteps} />

      {/* Metadata row */}
      <div className="flex flex-wrap gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600 dark:border-slate-600 dark:text-slate-400">
          <Clock className="h-3 w-3" />
          Est: {result.estimatedResolutionTime}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600 dark:border-slate-600 dark:text-slate-400">
          <Users className="h-3 w-3" />
          {result.assignedTier}
        </span>
        {result.requiresEscalation && (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-orange-300 bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700 dark:border-orange-800 dark:bg-orange-950/30 dark:text-orange-400">
            <AlertTriangle className="h-3 w-3" />
            Escalation: {result.escalationReason}
          </span>
        )}
      </div>

      {/* Formatted Ticket */}
      <div className="border-t border-slate-200 pt-5 dark:border-slate-700">
        <TicketExport ticket={result.formattedTicket} />
      </div>
    </motion.div>
  );
}
