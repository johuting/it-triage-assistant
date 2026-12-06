import { NextRequest, NextResponse } from 'next/server';
import { supabase, supabaseEnabled } from '@/lib/supabase';

export async function GET() {
  if (!supabaseEnabled || !supabase) {
    return NextResponse.json({ tickets: [], enabled: false });
  }

  const { data, error } = await supabase
    .from('tickets')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error('Supabase fetch error:', error.message);
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 });
  }

  return NextResponse.json({ tickets: data, enabled: true });
}

export async function POST(req: NextRequest) {
  if (!supabaseEnabled || !supabase) {
    return NextResponse.json({ saved: false, enabled: false });
  }

  try {
    const body = await req.json();

    const { error } = await supabase.from('tickets').insert({
      issue_description: body.input?.issueDescription,
      affected_user_count: body.input?.affectedUserCount,
      user_type: body.input?.userType,
      priority: body.priority,
      priority_rationale: body.priorityRationale,
      category: body.category,
      subcategory: body.subcategory,
      summary: body.summary,
      impact_assessment: body.impactAssessment,
      resolution_steps: body.resolutionSteps,
      estimated_resolution_time: body.estimatedResolutionTime,
      requires_escalation: body.requiresEscalation,
      escalation_reason: body.escalationReason,
      assigned_tier: body.assignedTier,
      session_id: body.sessionId,
    });

    if (error) {
      console.error('Supabase insert error:', error.message);
      return NextResponse.json({ error: 'Failed to save ticket' }, { status: 500 });
    }

    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
