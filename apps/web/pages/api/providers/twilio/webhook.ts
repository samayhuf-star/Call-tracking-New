import type { NextApiRequest, NextApiResponse } from 'next'
import { normalizeTwilio } from '@call-tracking/schemas'
import { recordInboundEvent } from '../../_utils/supabase'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	if (req.method !== 'POST') {
		res.status(405).end()
		return
	}
	// TODO: verify Twilio signature using TWILIO_AUTH_TOKEN
	const payload = req.body ?? {}
	const normalized = normalizeTwilio(payload)
	await recordInboundEvent('twilio', 'inbound', normalized)
	res.status(200).json({ ok: true })
}
