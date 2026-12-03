import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  getAdminFromRequest,
  isSupabaseConfigured,
  supabaseFetch,
} from '../_lib/careersStore.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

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

  const id = String(req.query.id || '').trim();
  if (!id) {
    return res.status(400).json({ error: 'Application id is required.' });
  }

  try {
    const appRes = await supabaseFetch(
      `/rest/v1/applications?id=eq.${encodeURIComponent(
        id
      )}&select=resume_filename,resume_mime,resume_storage_path`,
      { method: 'GET' }
    );

    if (!appRes.ok) {
      return res.status(appRes.status).json({ error: 'Application not found.' });
    }

    const rows = (await appRes.json()) as Array<{
      resume_filename: string;
      resume_mime: string;
      resume_storage_path: string;
    }>;

    const appRow = rows[0];
    if (!appRow) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    const fileRes = await supabaseFetch(
      `/storage/v1/object/resumes/${appRow.resume_storage_path}`,
      { method: 'GET' }
    );

    if (!fileRes.ok) {
      return res
        .status(fileRes.status)
        .json({ error: 'Failed to retrieve stored resume.' });
    }

    const arrayBuf = await fileRes.arrayBuffer();
    const safeDownloadName = appRow.resume_filename.replace(/"/g, '');

    res.setHeader('Content-Type', appRow.resume_mime);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeDownloadName}"`
    );
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(Buffer.from(arrayBuf));
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Resume download error',
    });
  }
}
