import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { triageOutputSchema } from '@/lib/triage-schema';
import { POST } from '@/app/api/triage/route';

// Mock the Anthropic client so no network call ever happens.
const { mockCreate } = vi.hoisted(() => ({ mockCreate: vi.fn() }));

vi.mock('@/lib/anthropic', () => ({
  getAnthropicClient: () => ({ messages: { create: mockCreate } }),
}));

const validTriageJson = {
  priority: 'P3',
  priorityRationale: 'Single user impacted and a workaround exists.',
  category: 'Software / Application',
  subcategory: 'Microsoft Outlook',
  summary: 'Outlook crashes on startup for one user.',
  impactAssessment:
    'One standard user cannot access email from the desktop client. Webmail remains available as a workaround.',
  resolutionSteps: [
    'Start Outlook in safe mode to rule out add-in faults.',
    'Disable recently installed add-ins.',
    'Repair the Office installation if the crash persists.',
  ],
  estimatedResolutionTime: '30-45 minutes',
  requiresEscalation: false,
  escalationReason: null,
  assignedTier: 'Tier 1',
};

function modelReply(text: string) {
  return { content: [{ type: 'text', text }] };
}

function makeRequest(body: string | undefined, ip: string) {
  return new NextRequest('http://localhost/api/triage', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
    },
    body,
  });
}

const validInput = {
  issueDescription:
    'Outlook crashes immediately on startup for one user since this morning.',
  affectedUserCount: '1',
  userType: 'Standard',
};

describe('POST /api/triage', () => {
  beforeEach(() => {
    mockCreate.mockReset();
  });

  it('returns 200 with a schema-valid body for a well-formed request', async () => {
    mockCreate.mockResolvedValue(
      modelReply('```json\n' + JSON.stringify(validTriageJson) + '\n```')
    );

    const res = await POST(makeRequest(JSON.stringify(validInput), '10.0.0.1'));
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(triageOutputSchema.safeParse(body).success).toBe(true);
    expect(body.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(body.input.issueDescription).toBe(validInput.issueDescription);
    expect(body.formattedTicket).toContain('PRIORITY: P3 - Medium');
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it('rejects a malformed request with 400 before calling the model', async () => {
    const res = await POST(
      makeRequest(
        JSON.stringify({ ...validInput, issueDescription: 'too short' }),
        '10.0.0.2'
      )
    );
    expect(res.status).toBe(400);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('rejects an empty request body with 400', async () => {
    const res = await POST(makeRequest(undefined, '10.0.0.3'));
    expect(res.status).toBe(400);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('fails safely when the model returns schema-invalid JSON', async () => {
    mockCreate.mockResolvedValue(
      modelReply(
        '```json\n' +
          JSON.stringify({ ...validTriageJson, priority: 'P9' }) +
          '\n```'
      )
    );

    const res = await POST(makeRequest(JSON.stringify(validInput), '10.0.0.4'));
    expect(res.status).toBeGreaterThanOrEqual(400);
    const body = await res.json();
    expect(body.error).toBeDefined();
    expect(body.priority).toBeUndefined();
  });

  it('fails safely when the model returns no JSON at all', async () => {
    mockCreate.mockResolvedValue(modelReply('Sorry, I cannot help with that.'));

    const res = await POST(makeRequest(JSON.stringify(validInput), '10.0.0.5'));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toBeDefined();
  });
});
