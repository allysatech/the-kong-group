import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isSupabaseConfigured, supabaseFetch } from './_lib/careersStore.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      configured: false,
      error: 'Recruitment database not configured.',
    });
  }

  try {
    const response = await supabaseFetch(
      '/rest/v1/vacancies?status=eq.published&order=created_at.desc',
      { method: 'GET' }
    );
    if (!response.ok) {
      const msg = await response.text();
      return res.status(response.status).json({ error: msg });
    }
    const vacancies = await response.json();
    return res.status(200).json({ configured: true, vacancies });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to load vacancies',
    });
  }
}
