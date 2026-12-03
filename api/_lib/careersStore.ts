import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';

export type EmploymentType = 'Full-time' | 'Part-time' | 'Internship';
export type VacancyStatus = 'draft' | 'published' | 'closed';
export type ApplicationStatus =
  | 'New'
  | 'Shortlisted'
  | 'Interview'
  | 'Hired'
  | 'Rejected';

export const ALLOWED_RESUME_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const SESSION_COOKIE_NAME = 'tkg_admin_session';

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export async function supabaseFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const baseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!baseUrl || !serviceKey) {
    throw new Error('SUPABASE_UNCONFIGURED');
  }

  const headers = new Headers(init.headers);
  headers.set('apikey', serviceKey);
  headers.set('Authorization', `Bearer ${serviceKey}`);
  if (!headers.has('Content-Type') && typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
  });
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    'tkg-dev-local-session-secret-change-in-production'
  );
}

export function verifyCredentials(email: string, password: string): boolean {
  const normalized = email.trim().toLowerCase();
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.ADMIN_PASSWORD?.trim();

  if (configuredEmail && configuredPassword) {
    return normalized === configuredEmail && password === configuredPassword;
  }

  const validEmails = new Set([
    'allysa.techaf@gmail.com',
    'admin@thekonggroup.my',
  ]);
  const validPasswords = new Set(['admin123', 'KongAdmin2026!']);
  return validEmails.has(normalized) && validPasswords.has(password);
}

export function createSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email: email.trim().toLowerCase(),
      exp: Date.now() + 1000 * 60 * 60 * 12,
    })
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
): { email: string } | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { email?: string; exp?: number };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export function getAdminFromRequest(
  req: VercelRequest
): { email: string } | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    const session = verifySessionToken(bearer);
    if (session) return session;
  }

  const rawCookie = req.headers.cookie || '';
  const cookies = rawCookie.split(';').map((c) => c.trim());
  for (const cookie of cookies) {
    if (cookie.startsWith(`${SESSION_COOKIE_NAME}=`)) {
      const value = decodeURIComponent(
        cookie.slice(SESSION_COOKIE_NAME.length + 1)
      );
      const session = verifySessionToken(value);
      if (session) return session;
    }
  }

  return null;
}

export function setSessionCookie(res: VercelResponse, token: string): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(
      token
    )}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 12}${secure}`
  );
}

export function clearSessionCookie(res: VercelResponse): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
  );
}

export function validateResumeFile(input: {
  filename: string;
  mimeType: string;
  base64: string;
}): { ok: true; buffer: Buffer; mime: string; safeName: string } | { ok: false; error: string } {
  const cleanName = input.filename.replace(/[^\w.\-()\s]/g, '_').trim();
  const lower = cleanName.toLowerCase();

  if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
    return {
      ok: false,
      error: 'Only PDF (.pdf) and Word (.docx) resumes are accepted.',
    };
  }

  const rawBase64 = input.base64.includes(',')
    ? input.base64.split(',').pop() || ''
    : input.base64;

  const buffer = Buffer.from(rawBase64, 'base64');
  if (buffer.length === 0) {
    return { ok: false, error: 'Uploaded resume file appears to be empty.' };
  }
  if (buffer.length > ALLOWED_RESUME_MAX_BYTES) {
    return { ok: false, error: 'Resume file must be 5 MB or smaller.' };
  }

  // Magic-byte validation to reject renamed executables/images
  const isPdfSignature = buffer.subarray(0, 4).toString('ascii') === '%PDF';
  const isZipSignature =
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    (buffer[2] === 0x03 || buffer[2] === 0x05);

  if (lower.endsWith('.pdf')) {
    if (!isPdfSignature) {
      return { ok: false, error: 'Invalid PDF file content.' };
    }
    return {
      ok: true,
      buffer,
      mime: 'application/pdf',
      safeName: cleanName,
    };
  }

  if (!isZipSignature) {
    return { ok: false, error: 'Invalid DOCX file content.' };
  }

  const mime = ALLOWED_RESUME_MIMES.has(input.mimeType)
    ? input.mimeType
    : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  return {
    ok: true,
    buffer,
    mime,
    safeName: cleanName,
  };
}
