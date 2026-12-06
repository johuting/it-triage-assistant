-- TechTriage AI — optional ticket history table.
-- Run this in your Supabase project's SQL editor before enabling
-- NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY.

create table if not exists tickets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  issue_description text,
  affected_user_count text,
  user_type text,
  priority text,
  priority_rationale text,
  category text,
  subcategory text,
  summary text,
  impact_assessment text,
  resolution_steps jsonb,
  estimated_resolution_time text,
  requires_escalation boolean,
  escalation_reason text,
  assigned_tier text,
  session_id text
);

create index if not exists tickets_created_at_idx on tickets (created_at desc);
