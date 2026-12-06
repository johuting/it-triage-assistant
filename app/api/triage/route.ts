import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAnthropicClient } from '@/lib/anthropic';
import { SYSTEM_PROMPT, buildTriagePrompt } from '@/lib/prompts';
import { triageOutputSchema } from '@/lib/triage-schema';
import { stripHtml } from '@/lib/utils';
import { rateLimit } from '@/lib/rate-limit';
import { v4 as uuidv4 } from 'uuid';
import type { TriageInput } from '@/types/triage';

const inputSchema = z.object({
  issueDescription: z.string().min(20).max(2000),
  affectedUserCount: z.enum(['1', '2-5', '6-20', '20+']),
  userType: z.enum(['Standard', 'VIP/Executive', 'External']),
});

function buildFormattedTicket(
  input: TriageInput,
  triage: z.infer<typeof triageOutputSchema>
): string {
  const steps = triage.resolutionSteps
    .map((s, i) => `${i + 1}. ${s}`)
    .join('\n');

  return `TITLE: ${triage.summary}
PRIORITY: ${triage.priority} - ${
    triage.priority === 'P1'
      ? 'Critical'
      : triage.priority === 'P2'
        ? 'High'
        : triage.priority === 'P3'
          ? 'Medium'
          : 'Low'
  }
CATEGORY: ${triage.category}
SUBCATEGORY: ${triage.subcategory}
DESCRIPTION:
${input.issueDescription}

IMPACT: ${triage.impactAssessment}

RESOLUTION STEPS:
${steps}

ESTIMATED TIME: ${triage.estimatedResolutionTime}
ASSIGNED TIER: ${triage.assignedTier}${
    triage.requiresEscalation
      ? `\nESCALATION: Yes — ${triage.escalationReason}`
      : ''
  }`;
}

export async function POST(req: NextRequest) {
  try {
    // Check request size
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 10240) {
      return NextResponse.json(
        { error: 'Request too large. Maximum 10KB.' },
        { status: 413 }
      );
    }

    // Rate limiting
    const forwarded = req.headers.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0]?.trim() || 'unknown';
    const { success, remaining } = rateLimit(ip);

    if (!success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Maximum 20 requests per hour.' },
        { status: 429, headers: { 'X-RateLimit-Remaining': '0' } }
      );
    }

    const body = await req.json();
    const input = inputSchema.parse(body);

    // Sanitize input
    const sanitizedInput: TriageInput = {
      ...input,
      issueDescription: stripHtml(input.issueDescription),
    };

    const client = getAnthropicClient();
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: buildTriagePrompt(sanitizedInput),
        },
      ],
    });

    const rawText =
      message.content[0].type === 'text' ? message.content[0].text : '';

    // Extract JSON from Claude's response
    const jsonMatch =
      rawText.match(/```json\n?([\s\S]*?)\n?```/) ||
      rawText.match(/(\{[\s\S]*\})/);
    if (!jsonMatch) {
      throw new Error('Could not parse AI response');
    }

    const parsed = JSON.parse(jsonMatch[1]);
    const validated = triageOutputSchema.parse(parsed);

    const result = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      input: sanitizedInput,
      ...validated,
      formattedTicket: buildFormattedTicket(sanitizedInput, validated),
    };

    return NextResponse.json(result, {
      headers: { 'X-RateLimit-Remaining': String(remaining) },
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'Invalid JSON body.' },
        { status: 400 }
      );
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input. Please check your submission.' },
        { status: 400 }
      );
    }

    const summary =
      error instanceof Error ? error.message : 'Unknown error';
    console.error('Triage error:', summary);

    return NextResponse.json(
      { error: 'Triage failed. Please try again.' },
      { status: 500 }
    );
  }
}
