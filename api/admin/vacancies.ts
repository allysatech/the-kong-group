import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  getAdminFromRequest,
  isSupabaseConfigured,
  supabaseFetch,
} from '../_lib/careersStore.js';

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
        '/rest/v1/vacancies?order=created_at.desc',
        { method: 'GET' }
      );
      const data = await response.json();
      return res.status(response.status).json(
        response.ok ? { vacancies: data } : data
      );
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const payload = {
        title: String(body.title || '').trim(),
        brand: String(body.brand || '').trim(),
        outlet_location: String(body.outlet_location || '').trim(),
        employment_type: body.employment_type,
        description: String(body.description || '').trim(),
        requirements: Array.isArray(body.requirements)
          ? body.requirements.map((r: unknown) => String(r).trim()).filter(Boolean)
          : [],
        status: body.status || 'draft',
      };

      const response = await supabaseFetch('/rest/v1/vacancies', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      return res.status(response.ok ? 201 : response.status).json(
        response.ok
          ? { vacancy: Array.isArray(data) ? data[0] : data }
          : data
      );
    }

    if (req.method === 'PATCH') {
      const body = req.body || {};
      const id = String(body.id || req.query.id || '').trim();
      if (!id) {
        return res.status(400).json({ error: 'Vacancy id is required.' });
      }
      const updates: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      for (const key of [
        'title',
        'brand',
        'outlet_location',
        'employment_type',
        'description',
        'requirements',
        'status',
      ]) {
        if (body[key] !== undefined) updates[key] = body[key];
      }

      const response = await supabaseFetch(
        `/rest/v1/vacancies?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(updates),
        }
      );
      const data = await response.json();
      return res.status(response.status).json(
        response.ok
          ? { vacancy: Array.isArray(data) ? data[0] : data }
          : data
      );
    }

    if (req.method === 'DELETE') {
      const id = String(req.query.id || req.body?.id || '').trim();
      if (!id) {
        return res.status(400).json({ error: 'Vacancy id is required.' });
      }
      const response = await supabaseFetch(
        `/rest/v1/vacancies?id=eq.${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      );
      return res
        .status(response.ok ? 200 : response.status)
        .json({ deleted: response.ok });
    }

    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Admin vacancy error',
    });
  }
}
