import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  clearSessionCookie,
  createSessionToken,
  getAdminFromRequest,
  setSessionCookie,
  verifyCredentials,
} from '../_lib/careersStore.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const admin = getAdminFromRequest(req);
    if (!admin) {
      return res.status(401).json({ authenticated: false });
    }
    return res.status(200).json({ authenticated: true, email: admin.email });
  }

  if (req.method === 'POST') {
    const body = (req.body || {}) as { email?: string; password?: string };
    const email = body.email?.trim() || '';
    const password = body.password || '';

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: 'Please enter your admin email and password.' });
    }

    if (!verifyCredentials(email, password)) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    const token = createSessionToken(email);
    setSessionCookie(res, token);
    return res.status(200).json({
      authenticated: true,
      email: email.toLowerCase(),
      token,
    });
  }

  if (req.method === 'DELETE') {
    clearSessionCookie(res);
    return res.status(200).json({ authenticated: false });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
