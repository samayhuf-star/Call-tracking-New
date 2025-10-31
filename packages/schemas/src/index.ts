import { z } from 'zod'

export const ProviderLiteral = z.union([
	z.literal('twilio'),
	z.literal('telnyx'),
	z.literal('plivo'),
	z.literal('vonage'),
])
export type Provider = z.infer<typeof ProviderLiteral>

export const CampaignSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	description: z.string().nullable().optional(),
	is_active: z.boolean(),
	created_at: z.string(),
})
export interface Campaign extends z.infer<typeof CampaignSchema> {}

export const BuyerSchema = z.object({
	id: z.string().uuid(),
	name: z.string(),
	phone_e164: z.string(),
	is_active: z.boolean(),
	postback_url: z.string().url().nullable().optional(),
	created_at: z.string(),
})
export interface Buyer extends z.infer<typeof BuyerSchema> {}

export const TrackingNumberSchema = z.object({
	id: z.string().uuid(),
	campaign_id: z.string().uuid(),
	number_e164: z.string(),
	provider: ProviderLiteral,
	provider_number_id: z.string(),
	is_active: z.boolean(),
	created_at: z.string(),
})
export interface TrackingNumber extends z.infer<typeof TrackingNumberSchema> {}

export const BuyerRouteSchema = z.object({
	id: z.string().uuid(),
	campaign_id: z.string().uuid(),
	buyer_id: z.string().uuid(),
	weight: z.number().int().nonnegative(),
	is_active: z.boolean(),
	created_at: z.string(),
})
export interface BuyerRoute extends z.infer<typeof BuyerRouteSchema> {}

export const CallSchema = z.object({
	id: z.string().uuid(),
	provider: ProviderLiteral,
	provider_call_id: z.string(),
	source_number_e164: z.string(),
	destination_number_e164: z.string(),
	tracking_number_id: z.string().uuid().nullable().optional(),
	campaign_id: z.string().uuid().nullable().optional(),
	buyer_id: z.string().uuid().nullable().optional(),
	status: z.string(),
	started_at: z.string().nullable().optional(),
	answered_at: z.string().nullable().optional(),
	ended_at: z.string().nullable().optional(),
	duration_seconds: z.number().int().nullable().optional(),
	recording_url: z.string().nullable().optional(),
	created_at: z.string(),
})
export interface Call extends z.infer<typeof CallSchema> {}

export const CallEventSchema = z.object({
	id: z.number().int().optional(),
	call_id: z.string().uuid().nullable().optional(),
	provider: ProviderLiteral,
	event_type: z.string(),
	event_timestamp: z.string().optional(),
	raw_payload: z.record(z.any()),
})
export interface CallEvent extends z.infer<typeof CallEventSchema> {}

// Normalized inbound webhook payload across providers
export const InboundCallWebhookSchema = z.object({
	provider: ProviderLiteral,
	providerCallId: z.string(),
	sourceNumberE164: z.string(),
	destinationNumberE164: z.string(),
	status: z.string(),
	startedAt: z.string().optional(),
	answeredAt: z.string().optional(),
	endedAt: z.string().optional(),
	durationSeconds: z.number().int().optional(),
	recordingUrl: z.string().optional(),
	raw: z.record(z.any()),
})
export interface InboundCallWebhook extends z.infer<typeof InboundCallWebhookSchema> {}

export function normalizeTwilio(payload: Record<string, any>): InboundCallWebhook {
	return {
		provider: 'twilio',
		providerCallId: String(payload.CallSid ?? ''),
		sourceNumberE164: String(payload.From ?? ''),
		destinationNumberE164: String(payload.To ?? ''),
		status: String(payload.CallStatus ?? ''),
		startedAt: payload.StartTime ? String(payload.StartTime) : undefined,
		answeredAt: payload.AnsweredTime ? String(payload.AnsweredTime) : undefined,
		endedAt: payload.EndTime ? String(payload.EndTime) : undefined,
		durationSeconds: payload.CallDuration ? Number(payload.CallDuration) : undefined,
		recordingUrl: payload.RecordingUrl ? String(payload.RecordingUrl) : undefined,
		raw: payload,
	}
}

export function normalizeTelnyx(payload: Record<string, any>): InboundCallWebhook {
	const data = payload.data ?? {}
	const record = data.record ?? {}
	return {
		provider: 'telnyx',
		providerCallId: String(record.call_control_id ?? record.call_session_id ?? ''),
		sourceNumberE164: String(record.from ?? ''),
		destinationNumberE164: String(record.to ?? ''),
		status: String(payload.event_type ?? ''),
		startedAt: record.start_time ? String(record.start_time) : undefined,
		answeredAt: record.answered_at ? String(record.answered_at) : undefined,
		endedAt: record.ended_at ? String(record.ended_at) : undefined,
		durationSeconds: record.duration_sec ? Number(record.duration_sec) : undefined,
		recordingUrl: record.recording_url ? String(record.recording_url) : undefined,
		raw: payload,
	}
}

export function normalizePlivo(payload: Record<string, any>): InboundCallWebhook {
	return {
		provider: 'plivo',
		providerCallId: String(payload.CallUUID ?? ''),
		sourceNumberE164: String(payload.From ?? ''),
		destinationNumberE164: String(payload.To ?? ''),
		status: String(payload.CallStatus ?? ''),
		startedAt: payload.StartTime ? String(payload.StartTime) : undefined,
		answeredAt: payload.AnswerTime ? String(payload.AnswerTime) : undefined,
		endedAt: payload.EndTime ? String(payload.EndTime) : undefined,
		durationSeconds: payload.Duration ? Number(payload.Duration) : undefined,
		recordingUrl: payload.RecordingURL ? String(payload.RecordingURL) : undefined,
		raw: payload,
	}
}

export function normalizeVonage(payload: Record<string, any>): InboundCallWebhook {
	return {
		provider: 'vonage',
		providerCallId: String(payload.uuid ?? ''),
		sourceNumberE164: String(payload.from?.number ?? ''),
		destinationNumberE164: String(payload.to?.number ?? ''),
		status: String(payload.status ?? ''),
		startedAt: payload.start_time ? String(payload.start_time) : undefined,
		answeredAt: payload.answer_time ? String(payload.answer_time) : undefined,
		endedAt: payload.end_time ? String(payload.end_time) : undefined,
		durationSeconds: payload.duration ? Number(payload.duration) : undefined,
		recordingUrl: payload.recording_url ? String(payload.recording_url) : undefined,
		raw: payload,
	}
}
