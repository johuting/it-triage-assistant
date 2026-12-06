import { z } from 'zod';

export const triageOutputSchema = z.object({
  priority: z.enum(['P1', 'P2', 'P3', 'P4']),
  priorityRationale: z.string(),
  category: z.enum([
    'Hardware',
    'Software / Application',
    'Network / Connectivity',
    'Access & Identity',
    'Email & Collaboration',
    'Security Incident',
    'Cloud Services',
    'Printing',
    'Data / Storage',
    'Other',
  ]),
  subcategory: z.string(),
  summary: z.string(),
  impactAssessment: z.string(),
  resolutionSteps: z.array(z.string()).min(3).max(7),
  estimatedResolutionTime: z.string(),
  requiresEscalation: z.boolean(),
  escalationReason: z.string().nullable().optional(),
  assignedTier: z.enum(['Tier 1', 'Tier 2', 'Tier 3', 'Vendor']),
});

export type TriageOutputSchema = z.infer<typeof triageOutputSchema>;
