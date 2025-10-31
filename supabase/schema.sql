-- Supabase schema for Call Tracking Platform
-- Run in Supabase SQL editor

create table if not exists public.campaigns (
	id uuid primary key default gen_random_uuid(),
	name text not null,
	description text,
	is_active boolean not null default true,
	created_at timestamptz not null default now()
);

create table if not exists public.buyers (
	id uuid primary key default gen_random_uuid(),
	name text not null,
	phone_e164 text not null,
	is_active boolean not null default true,
	postback_url text,
	created_at timestamptz not null default now()
);

create table if not exists public.tracking_numbers (
	id uuid primary key default gen_random_uuid(),
	campaign_id uuid not null references public.campaigns(id) on delete cascade,
	number_e164 text not null unique,
	provider text not null check (provider in ('twilio','telnyx','plivo','vonage')),
	provider_number_id text not null,
	is_active boolean not null default true,
	created_at timestamptz not null default now()
);

create table if not exists public.buyer_routes (
	id uuid primary key default gen_random_uuid(),
	campaign_id uuid not null references public.campaigns(id) on delete cascade,
	buyer_id uuid not null references public.buyers(id) on delete cascade,
	weight integer not null check (weight >= 0),
	is_active boolean not null default true,
	created_at timestamptz not null default now(),
	unique (campaign_id, buyer_id)
);

create table if not exists public.calls (
	id uuid primary key default gen_random_uuid(),
	provider text not null check (provider in ('twilio','telnyx','plivo','vonage')),
	provider_call_id text not null,
	source_number_e164 text not null,
	destination_number_e164 text not null,
	tracking_number_id uuid references public.tracking_numbers(id),
	campaign_id uuid references public.campaigns(id),
	buyer_id uuid references public.buyers(id),
	status text not null, -- ringing|answered|completed|failed
	started_at timestamptz,
	answered_at timestamptz,
	ended_at timestamptz,
	duration_seconds integer,
	recording_url text,
	created_at timestamptz not null default now(),
	unique (provider, provider_call_id)
);

create table if not exists public.call_events (
	id bigint generated always as identity primary key,
	call_id uuid references public.calls(id) on delete cascade,
	provider text not null,
	event_type text not null,
	event_timestamp timestamptz not null default now(),
	raw_payload jsonb not null
);

-- Reporting views
create view if not exists public.report_calls_by_day as
select
	date_trunc('day', coalesce(answered_at, started_at, created_at)) as day,
	campaign_id,
	buyer_id,
	count(*) as total_calls,
	sum(case when status = 'answered' then 1 else 0 end) as answered,
	sum(coalesce(duration_seconds,0)) as total_seconds
from public.calls
group by 1,2,3
order by 1 desc;

-- Helpful indexes
create index if not exists idx_calls_campaign on public.calls (campaign_id);
create index if not exists idx_calls_buyer on public.calls (buyer_id);
create index if not exists idx_calls_started on public.calls (started_at);
create index if not exists idx_tracking_numbers_campaign on public.tracking_numbers (campaign_id);

-- RLS (enable and add minimal safe policies if exposing to clients)
-- alter table public.campaigns enable row level security;
-- alter table public.buyers enable row level security;
-- alter table public.tracking_numbers enable row level security;
-- alter table public.buyer_routes enable row level security;
-- alter table public.calls enable row level security;
-- alter table public.call_events enable row level security;
-- Example: create policy read_all for authenticated on public.calls using (true);
