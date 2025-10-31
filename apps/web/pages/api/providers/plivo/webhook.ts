import type { NextApiRequest, NextApiResponse } from 'next'
import { normalizePlivo } from '@call-tracking/schemas'
import { recordInboundEvent } from '../../_utils/supabase'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	if (req.method !== 'POST') {
		res.status(405).end()
		return
	}
	// TODO: verify Plivo signature using PLIVO_AUTH_TOKEN
	const payload = req.body ?? {}
	const normalized = normalizePlivo(payload)
	await recordInboundEvent('plivo', 'inbound', normalized)
	res.status(200).json({ ok: true })
}
