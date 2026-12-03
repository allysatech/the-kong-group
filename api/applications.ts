import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  isSupabaseConfigured,
  supabaseFetch,
  validateResumeFile,
} from './_lib/careersStore.js';

interface SubmitBody {
  vacancyId?: string | null;
  fullName?: string;
  phone?: string;
  email?: string;
  position?: string;
  message?: string;
  privacyAccepted?: boolean;
  resume?: {
    filename?: string;
    mimeType?: string;
    base64?: string;
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      configured: false,
      error: 'Recruitment database not configured.',
    });
  }

  const body = (req.body || {}) as SubmitBody;
  const fullName = body.fullName?.trim() || '';
  const phone = body.phone?.trim() || '';
  const email = body.email?.trim().toLowerCase() || '';
  const position = body.position?.trim() || '';
  const message = body.message?.trim() || '';
  const vacancyId = body.vacancyId?.trim() || null;

  if (!fullName || !phone || !email || !position) {
    return res
      .status(400)
      .json({ error: 'Please complete all required application fields.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res
      .status(400)
      .json({ error: 'Please enter a valid email address.' });
  }

  if (!body.privacyAccepted) {
    return res.status(400).json({
      error: 'Please accept the Privacy Notice before submitting.',
    });
  }

  if (
    !body.resume?.filename ||
    !body.resume?.base64 ||
    !body.resume?.mimeType
  ) {
    return res.status(400).json({ error: 'Please upload your resume.' });
  }

  const resumeCheck = validateResumeFile({
    filename: body.resume.filename,
    mimeType: body.resume.mimeType,
    base64: body.resume.base64,
  });

  if (!resumeCheck.ok) {
    return res.status(400).json({ error: resumeCheck.error });
  }

  try {
    // Prevent duplicate submissions
    const dupRes = await supabaseFetch(
      `/rest/v1/applications?email=ilike.${encodeURIComponent(
        email
      )}&position=ilike.${encodeURIComponent(position)}&select=id`,
      { method: 'GET' }
    );

    if (dupRes.ok) {
      const existing = (await dupRes.json()) as Array<{ id: string }>;
      if (existing.length > 0) {
        return res.status(409).json({
          error:
            'An application with this email for this position has already been submitted.',
        });
      }
    }

    // Store resume privately in Supabase Storage
    const storagePath = `applications/${new Date()
      .toISOString()
      .slice(0, 10)}/${crypto.randomUUID()}-${resumeCheck.safeName}`;

    const uploadRes = await supabaseFetch(
      `/storage/v1/object/resumes/${storagePath}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': resumeCheck.mime,
          'x-upsert': 'false',
        },
        body: new Uint8Array(resumeCheck.buffer),
      }
    );

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      return res
        .status(500)
        .json({ error: `Failed to store resume securely: ${errText}` });
    }

    const insertRes = await supabaseFetch('/rest/v1/applications', {
      method: 'POST',
      headers: {
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        vacancy_id: vacancyId,
        full_name: fullName,
        phone,
        email,
        position,
        resume_filename: resumeCheck.safeName,
        resume_mime: resumeCheck.mime,
        resume_size: resumeCheck.buffer.length,
        resume_storage_path: storagePath,
        message,
        privacy_accepted: true,
        status: 'New',
      }),
    });

    if (!insertRes.ok) {
      const msg = await insertRes.text();
      if (insertRes.status === 409) {
        return res.status(409).json({
          error:
            'An application with this email for this position has already been submitted.',
        });
      }
      return res.status(insertRes.status).json({ error: msg });
    }

    const created = await insertRes.json();
    return res.status(201).json({
      application: Array.isArray(created) ? created[0] : created,
    });
  } catch (err) {
    return res.status(500).json({
      error:
        err instanceof Error ? err.message : 'Failed to submit application.',
    });
  }
}
