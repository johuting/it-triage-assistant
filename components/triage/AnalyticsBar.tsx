'use client';

import type { TriageOutput } from '@/types/triage';
import { BarChart3, AlertTriangle, Tag, Clock } from 'lucide-react';

export default function AnalyticsBar({ tickets }: { tickets: TriageOutput[] }) {
  if (tickets.length === 0) return null;

  const today = new Date().toISOString().split('T')[0];
  const todayTickets = tickets.filter((t) => t.timestamp.startsWith(today));
  const urgentCount = tickets.filter(
    (t) => t.priority === 'P1' || t.priority === 'P2'
  ).length;

  const categoryCounts = tickets.reduce(
    (acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );
  const topCategory = Object.entries(categoryCounts).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0];

  const stats = [
    {
      icon: BarChart3,
      label: 'Tickets today',
      value: todayTickets.length,
    },
    {
      icon: AlertTriangle,
      label: 'P1/P2',
      value: urgentCount,
    },
    {
      icon: Tag,
      label: 'Top category',
      value: topCategory || '—',
    },
    {
      icon: Clock,
      label: 'Total triaged',
      value: tickets.length,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50"
        >
          <stat.icon className="h-4 w-4 text-teal-600" />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {stat.label}
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {stat.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
