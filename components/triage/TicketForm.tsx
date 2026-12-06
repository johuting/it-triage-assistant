'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send } from 'lucide-react';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

const formSchema = z.object({
  issueDescription: z
    .string()
    .min(20, 'Please describe the issue in at least 20 characters')
    .max(2000, 'Description must be under 2000 characters'),
  affectedUserCount: z.enum(['1', '2-5', '6-20', '20+']),
  userType: z.enum(['Standard', 'VIP/Executive', 'External']),
});

export type TicketFormData = z.infer<typeof formSchema>;

interface TicketFormProps {
  onSubmit: (data: TicketFormData) => void;
  isLoading: boolean;
}

export default function TicketForm({ onSubmit, isLoading }: TicketFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<TicketFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      issueDescription: '',
      affectedUserCount: '1',
      userType: 'Standard',
    },
  });

  const descriptionLength = watch('issueDescription')?.length || 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label
          htmlFor="issueDescription"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          Describe the issue
        </label>
        <textarea
          id="issueDescription"
          rows={5}
          placeholder="e.g. Multiple users cannot access shared drives since this morning. The VPN keeps disconnecting every few minutes..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-teal-400"
          {...register('issueDescription')}
        />
        <div className="mt-1 flex items-center justify-between">
          {errors.issueDescription ? (
            <p className="text-xs text-red-500">{errors.issueDescription.message}</p>
          ) : (
            <span />
          )}
          <span
            className={`text-xs ${
              descriptionLength > 2000
                ? 'text-red-500'
                : descriptionLength > 1800
                  ? 'text-yellow-500'
                  : 'text-slate-400'
            }`}
          >
            {descriptionLength}/2000
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="affectedUserCount"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Affected users
          </label>
          <select
            id="affectedUserCount"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            {...register('affectedUserCount')}
          >
            <option value="1">1 user</option>
            <option value="2-5">2–5 users</option>
            <option value="6-20">6–20 users</option>
            <option value="20+">20+ users</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="userType"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            User type
          </label>
          <select
            id="userType"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            {...register('userType')}
          >
            <option value="Standard">Standard</option>
            <option value="VIP/Executive">VIP / Executive</option>
            <option value="External">External</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-500 dark:hover:bg-teal-600"
      >
        {isLoading ? (
          <>
            <LoadingSpinner className="h-4 w-4 text-white" />
            Analysing ticket...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Triage Ticket
          </>
        )}
      </button>
    </form>
  );
}
