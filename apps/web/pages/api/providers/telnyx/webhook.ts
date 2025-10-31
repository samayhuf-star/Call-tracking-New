import type { NextApiRequest, NextApiResponse } from 'next'
import { normalizeTelnyx } from '@call-tracking/schemas'
import { recordInboundEvent } from '../../_utils/supabase'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	if (req.method !== 'POST') {
		res.status(405).end()
		return
	}
	// TODO: verify Telnyx signature using TELNYX_WEBHOOK_SECRET
	const payload = req.body ?? {}
	const normalized = normalizeTelnyx(payload)
	await recordInboundEvent('telnyx', 'inbound', normalized)
	res.status(200).json({ ok: true })
}
