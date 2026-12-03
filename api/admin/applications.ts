import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  getAdminFromRequest,
  isSupabaseConfigured,
  supabaseFetch,
} from '../_lib/careersStore.js';

const VALID_STATUSES = new Set([
  'New',
  'Shortlisted',
  'Interview',
  'Hired',
  'Rejected',
]);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Unauthorized admin access.' });
  }

  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      configured: false,
      error: 'Recruitment database not configured.',
    });
  }

  try {
    if (req.method === 'GET') {
      const response = await supabaseFetch(
        '/rest/v1/applications?order=created_at.desc',
        { method: 'GET' }
      );
      const data = await response.json();
      return res
        .status(response.status)
        .json(response.ok ? { applications: data } : data);
    }

    if (req.method === 'PATCH') {
      const body = req.body || {};
      const id = String(body.id || '').trim();
      const status = String(body.status || '').trim();
      if (!id || !VALID_STATUSES.has(status)) {
        return res
          .status(400)
          .json({ error: 'Valid application id and status are required.' });
      }

      const response = await supabaseFetch(
        `/rest/v1/applications?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            status,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      const data = await response.json();
      return res.status(response.status).json(
        response.ok
          ? { application: Array.isArray(data) ? data[0] : data }
          : data
      );
    }

    res.setHeader('Allow', 'GET, PATCH');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Admin applications error',
    });
  }
}
