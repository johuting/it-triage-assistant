import { CheckCircle2 } from 'lucide-react';

export default function ResolutionSteps({ steps }: { steps: string[] }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Resolution Steps
      </h3>
      <ol className="space-y-2">
        {steps.map((step, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-teal-600" />
            <span>
              <span className="font-medium text-slate-900 dark:text-white">Step {i + 1}:</span>{' '}
              {step}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
