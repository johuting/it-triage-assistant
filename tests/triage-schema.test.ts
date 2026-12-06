import { describe, expect, it } from 'vitest';
import { triageOutputSchema } from '@/lib/triage-schema';

const validPayload = {
  priority: 'P2',
  priorityRationale: 'Multiple users are blocked from a core business system.',
  category: 'Network / Connectivity',
  subcategory: 'VPN',
  summary: 'VPN connectivity failure affecting a team of remote users.',
  impactAssessment:
    'Six remote engineers cannot reach internal systems. Productivity is halted until connectivity is restored.',
  resolutionSteps: [
    'Confirm the VPN gateway is reachable and its certificate is valid.',
    'Check the identity provider for failed authentication events.',
    'Restart the VPN service on the affected gateway.',
    'Ask one affected user to reconnect and confirm access.',
  ],
  estimatedResolutionTime: '30-60 minutes',
  requiresEscalation: true,
  escalationReason: 'Multiple users blocked; gateway-level issue.',
  assignedTier: 'Tier 2',
};

describe('triageOutputSchema', () => {
  it('accepts a fully valid payload', () => {
    const result = triageOutputSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
  });

  it('accepts a payload without the optional escalationReason', () => {
    const { escalationReason, ...rest } = validPayload;
    expect(triageOutputSchema.safeParse(rest).success).toBe(true);
    expect(
      triageOutputSchema.safeParse({ ...rest, escalationReason: null }).success
    ).toBe(true);
  });

  it('rejects an unknown priority value', () => {
    const result = triageOutputSchema.safeParse({
      ...validPayload,
      priority: 'P5',
    });
    expect(result.success).toBe(false);
  });

  it('rejects fewer than 3 resolution steps', () => {
    const result = triageOutputSchema.safeParse({
      ...validPayload,
      resolutionSteps: ['Only step one.', 'Only step two.'],
    });
    expect(result.success).toBe(false);
  });

  it('rejects more than 7 resolution steps', () => {
    const result = triageOutputSchema.safeParse({
      ...validPayload,
      resolutionSteps: Array.from({ length: 8 }, (_, i) => `Step ${i + 1}`),
    });
    expect(result.success).toBe(false);
  });

  it('rejects a payload missing a required field', () => {
    const { summary, ...withoutSummary } = validPayload;
    expect(triageOutputSchema.safeParse(withoutSummary).success).toBe(false);
  });

  it('rejects an unknown assignedTier', () => {
    const result = triageOutputSchema.safeParse({
      ...validPayload,
      assignedTier: 'Tier 4',
    });
    expect(result.success).toBe(false);
  });

  it('rejects an unknown category', () => {
    const result = triageOutputSchema.safeParse({
      ...validPayload,
      category: 'Gardening',
    });
    expect(result.success).toBe(false);
  });
});
