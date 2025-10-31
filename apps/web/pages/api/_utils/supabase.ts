import { InboundCallWebhook } from '@call-tracking/schemas'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL) {
	console.warn('Missing NEXT_PUBLIC_SUPABASE_URL')
}
if (!SUPABASE_SERVICE_ROLE_KEY) {
	console.warn('Missing SUPABASE_SERVICE_ROLE_KEY')
}

async function insert(table: string, body: Record<string, any>) {
	if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return { error: 'Missing Supabase env' }
	const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
		method: 'POST',
		headers: {
			'apikey': SUPABASE_SERVICE_ROLE_KEY,
			'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
			'Content-Type': 'application/json',
			'Prefer': 'return=representation'
		},
		body: JSON.stringify(body)
	})
	if (!res.ok) {
		const text = await res.text()
		return { error: text }
	}
	return res.json()
}

export async function recordInboundEvent(provider: string, eventType: string, normalized: InboundCallWebhook) {
	// 1) upsert call
	const callPayload = {
		provider: normalized.provider,
		provider_call_id: normalized.providerCallId,
		source_number_e164: normalized.sourceNumberE164,
		destination_number_e164: normalized.destinationNumberE164,
		status: normalized.status,
		started_at: normalized.startedAt ?? null,
		answered_at: normalized.answeredAt ?? null,
		ended_at: normalized.endedAt ?? null,
		duration_seconds: normalized.durationSeconds ?? null,
		recording_url: normalized.recordingUrl ?? null,
	}
	await insert('calls', callPayload)

	// 2) raw event
	await insert('call_events', {
		provider,
		event_type: eventType,
		raw_payload: normalized.raw
	})
}
