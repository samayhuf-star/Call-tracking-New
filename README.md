# Call Tracking Platform (Monorepo)

A basic multi-provider call tracking platform with campaigns, tracking numbers, buyers/targets, call logs, and reporting.

## Tech Stack
- Apps: Next.js (web)
- DB: Supabase (Postgres + Auth + RLS)
- Shared: TypeScript + Zod schemas
- Telephony Providers (multi-provider): Twilio, Telnyx, Plivo, Vonage

## Features
- Campaigns with assigned tracking numbers
- Buyers/targets with weighted routing
- Inbound call webhooks (normalized across providers)
- Call logs + attribution to campaign and buyer
- Basic reporting views (by date, campaign, buyer)

## Getting Started

1) Prerequisites
- Node.js 18+
- Supabase project (URL + Service Role Key)
- Provider accounts (Twilio, Telnyx, Plivo, Vonage)

2) Environment
Create `.env.local` in `apps/web`:

```
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE
# Optional: per-provider secrets/webhook auth tokens
TWILIO_AUTH_TOKEN=...
TELNYX_WEBHOOK_SECRET=...
PLIVO_AUTH_TOKEN=...
VONAGE_SIGNATURE_SECRET=...
```

3) Database
Apply schema to Supabase (SQL editor):
- Open `supabase/schema.sql`
- Paste into Supabase SQL editor and run

4) Install and Run

```
yarn
cd apps/web
yarn dev
```

Expose local server for webhooks during development (choose one):
- `ngrok http 3000`
- `cloudflared tunnel --url http://localhost:3000`

5) Webhook URLs (configure in each provider dashboard)
- Twilio: `https://YOUR_HOST/api/providers/twilio/webhook`
- Telnyx: `https://YOUR_HOST/api/providers/telnyx/webhook`
- Plivo: `https://YOUR_HOST/api/providers/plivo/webhook`
- Vonage: `https://YOUR_HOST/api/providers/vonage/webhook`

## Data Model (high-level)
- campaigns: marketing campaigns
- buyers: call buyers/targets
- tracking_numbers: phone numbers assigned to campaigns
- buyer_routes: weighted routing from campaign to buyers
- calls: normalized call log rows
- call_events: raw provider events (for auditing)
- reporting views: rollups by date/campaign/buyer

## Provider Strategy (Recommended 4)
- Twilio: robust voice/SIP, global reach
- Telnyx: competitive pricing, feature-rich
- Plivo: reliable voice/messaging
- Vonage: mature platform and ecosystem

Use an abstraction layer to normalize events and commands (initiate calls, allocate numbers, fetch CDRs). Keep provider-specific code in `apps/web/pages/api/providers/*` and map to internal events and DB writes.

## Security
- Verify provider webhooks (signatures/secrets)
- Store secrets in server environment only (never expose service role key client-side)
- Apply RLS policies in Supabase (see `schema.sql` notes)

## Next Steps
- Add Tamagui UI scaffolding and authenticated dashboards
- Implement number provisioning flows per provider
- Add routing engine (weighted, schedules, caps)
- Build detailed reports and exports
