import type { NextApiRequest, NextApiResponse } from 'next'
import { normalizeVonage } from '@call-tracking/schemas'
import { recordInboundEvent } from '../../_utils/supabase'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	if (req.method !== 'POST') {
		res.status(405).end()
		return
	}
	// TODO: verify Vonage signature using VONAGE_SIGNATURE_SECRET
	const payload = req.body ?? {}
	const normalized = normalizeVonage(payload)
	await recordInboundEvent('vonage', 'inbound', normalized)
	res.status(200).json({ ok: true })
}
