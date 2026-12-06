import type { Priority } from '@/types/triage';
import { cn } from '@/lib/utils';

const priorityConfig: Record<
  Priority,
  { label: string; bg: string; text: string; border: string }
> = {
  P1: {
    label: 'P1 Critical',
    bg: 'bg-red-50 dark:bg-red-950/40',
    text: 'text-red-800 dark:text-red-300',
    border: 'border-red-500',
  },
  P2: {
    label: 'P2 High',
    bg: 'bg-orange-50 dark:bg-orange-950/40',
    text: 'text-orange-800 dark:text-orange-300',
    border: 'border-orange-500',
  },
  P3: {
    label: 'P3 Medium',
    bg: 'bg-yellow-50 dark:bg-yellow-950/40',
    text: 'text-yellow-800 dark:text-yellow-300',
    border: 'border-yellow-500',
  },
  P4: {
    label: 'P4 Low',
    bg: 'bg-green-50 dark:bg-green-950/40',
    text: 'text-green-800 dark:text-green-300',
    border: 'border-green-500',
  },
};

export default function PriorityBadge({ priority }: { priority: Priority }) {
  const config = priorityConfig[priority];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold',
        config.bg,
        config.text,
        config.border
      )}
    >
      {config.label}
    </span>
  );
}
