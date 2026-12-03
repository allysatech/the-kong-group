import type {
  ApplicationStatus,
  ApplicationSubmissionInput,
  JobApplication,
  Vacancy,
  VacancyInput,
} from '../types/careers';

const LOCAL_VACANCIES_KEY = 'tkg_careers_vacancies_v1';
const LOCAL_APPLICATIONS_KEY = 'tkg_careers_applications_v1';
const LOCAL_ADMIN_TOKEN_KEY = 'tkg_admin_token_v1';
const LOCAL_ADMIN_EMAIL_KEY = 'tkg_admin_email_v1';

const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

export const AVAILABLE_BRANDS = [
  'Kingu Kongu',
  'Kingu Ramen',
  'Lucky Kong',
  'Double Cheese Please',
  'The Kong Group HQ',
] as const;

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Internship',
] as const;

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'New',
  'Shortlisted',
  'Interview',
  'Hired',
  'Rejected',
];

function getStoredToken(): string | null {
  try {
    return window.sessionStorage.getItem(LOCAL_ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredAdminSession(): {
  authenticated: boolean;
  email: string | null;
  token: string | null;
} {
  try {
    const token = window.sessionStorage.getItem(LOCAL_ADMIN_TOKEN_KEY);
    const email = window.sessionStorage.getItem(LOCAL_ADMIN_EMAIL_KEY);
    return {
      authenticated: Boolean(token && email),
      email,
      token,
    };
  } catch {
    return { authenticated: false, email: null, token: null };
  }
}

function setStoredAdminSession(email: string, token: string): void {
  try {
    window.sessionStorage.setItem(LOCAL_ADMIN_TOKEN_KEY, token);
    window.sessionStorage.setItem(LOCAL_ADMIN_EMAIL_KEY, email);
  } catch {
    // Ignore storage quota errors
  }
}

function clearStoredAdminSession(): void {
  try {
    window.sessionStorage.removeItem(LOCAL_ADMIN_TOKEN_KEY);
    window.sessionStorage.removeItem(LOCAL_ADMIN_EMAIL_KEY);
  } catch {
    // Ignore
  }
}

async function tryApiFetch(
  url: string,
  init: RequestInit = {}
): Promise<{ ok: true; response: Response } | { ok: false; fallback: boolean; error?: string; status?: number }> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!headers.has('Content-Type') && typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  try {
    const response = await fetch(url, {
      ...init,
      headers,
      credentials: 'include',
    });

    const contentType = response.headers.get('content-type') || '';

    // Vite dev / static preview returns text/html for /api/*; fall back cleanly to browser store
    if (contentType.includes('text/html') || response.status === 404) {
      return { ok: false, fallback: true };
    }

    if (response.status === 503) {
      return { ok: false, fallback: true };
    }

    return { ok: true, response };
  } catch {
    return { ok: false, fallback: true };
  }
}

function readLocalVacancies(): Vacancy[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_VACANCIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalVacancies(list: Vacancy[]): void {
  window.localStorage.setItem(LOCAL_VACANCIES_KEY, JSON.stringify(list));
}

function readLocalApplications(): JobApplication[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_APPLICATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalApplications(list: JobApplication[]): void {
  window.localStorage.setItem(LOCAL_APPLICATIONS_KEY, JSON.stringify(list));
}

// IndexedDB private blob storage for local fallback (supports large PDFs/DOCX up to 5MB)
function openResumeDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open('tkg-resumes-db', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('resumes')) {
        db.createObjectStore('resumes');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveLocalResumeBlob(id: string, file: File): Promise<void> {
  const db = await openResumeDb();
  const buf = await file.arrayBuffer();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('resumes', 'readwrite');
    tx.objectStore('resumes').put({ buffer: buf, mime: file.type, name: file.name }, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function readLocalResumeBlob(
  id: string
): Promise<{ blob: Blob; filename: string } | null> {
  const db = await openResumeDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('resumes', 'readonly');
    const req = tx.objectStore('resumes').get(id);
    req.onsuccess = () => {
      const rec = req.result as
        | { buffer: ArrayBuffer; mime: string; name: string }
        | undefined;
      if (!rec) {
        resolve(null);
        return;
      }
      resolve({
        blob: new Blob([rec.buffer], {
          type: rec.mime || 'application/octet-stream',
        }),
        filename: rec.name,
      });
    };
    req.onerror = () => reject(req.error);
  });
}

export async function validateResumeClientFile(
  file: File
): Promise<{ ok: true } | { ok: false; error: string }> {
  const lower = file.name.toLowerCase();
  if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
    return {
      ok: false,
      error: 'Only PDF (.pdf) and Word (.docx) resumes are allowed.',
    };
  }

  if (file.size === 0) {
    return { ok: false, error: 'The selected file is empty.' };
  }

  if (file.size > MAX_RESUME_BYTES) {
    return {
      ok: false,
      error: 'Resume file size must be 5 MB or less.',
    };
  }

  const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (lower.endsWith('.pdf')) {
    const isPdf =
      head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46;
    if (!isPdf) {
      return {
        ok: false,
        error: 'The selected PDF file appears invalid or corrupted.',
      };
    }
  } else {
    const isZip =
      head[0] === 0x50 &&
      head[1] === 0x4b &&
      (head[2] === 0x03 || head[2] === 0x05);
    if (!isZip) {
      return {
        ok: false,
        error: 'The selected DOCX file appears invalid or corrupted.',
      };
    }
  }

  return { ok: true };
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Failed to read resume file.'));
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// PUBLIC CAREERS API
// ============================================================================

export async function fetchPublishedVacancies(): Promise<Vacancy[]> {
  const attempt = await tryApiFetch('/api/vacancies', { method: 'GET' });
  if (attempt.ok) {
    const data = (await attempt.response.json()) as {
      vacancies?: Vacancy[];
      error?: string;
    };
    if (!attempt.response.ok) {
      throw new Error(data.error || 'Failed to load open positions.');
    }
    return data.vacancies || [];
  }

  // Fallback local store — strictly returns ONLY published vacancies (zero sample vacancies)
  return readLocalVacancies()
    .filter((v) => v.status === 'published')
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function submitJobApplication(
  input: ApplicationSubmissionInput
): Promise<JobApplication> {
  const check = await validateResumeClientFile(input.file);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const base64 = await fileToBase64(input.file);

  const attempt = await tryApiFetch('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      vacancyId: input.vacancyId,
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      position: input.position.trim(),
      message: input.message.trim(),
      privacyAccepted: input.privacyAccepted,
      resume: {
        filename: input.file.name,
        mimeType:
          input.file.type ||
          (input.file.name.toLowerCase().endsWith('.pdf')
            ? 'application/pdf'
            : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
        base64,
      },
    }),
  });

  if (attempt.ok) {
    const data = (await attempt.response.json()) as {
      application?: JobApplication;
      error?: string;
    };
    if (!attempt.response.ok || !data.application) {
      throw new Error(data.error || 'Unable to submit your application.');
    }
    return data.application;
  }

  // Local fallback with duplicate prevention + private IndexedDB storage
  const normalizedEmail = input.email.trim().toLowerCase();
  const normalizedPosition = input.position.trim().toLowerCase();
  const existing = readLocalApplications();
  const isDuplicate = existing.some(
    (app) =>
      app.email.trim().toLowerCase() === normalizedEmail &&
      app.position.trim().toLowerCase() === normalizedPosition &&
      (app.vacancy_id || null) === (input.vacancyId || null)
  );

  if (isDuplicate) {
    throw new Error(
      'An application with this email for this position has already been submitted.'
    );
  }

  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `app_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  await saveLocalResumeBlob(id, input.file);

  const record: JobApplication = {
    id,
    vacancy_id: input.vacancyId,
    full_name: input.fullName.trim(),
    phone: input.phone.trim(),
    email: normalizedEmail,
    position: input.position.trim(),
    resume_filename: input.file.name,
    resume_mime:
      input.file.type ||
      (input.file.name.toLowerCase().endsWith('.pdf')
        ? 'application/pdf'
        : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
    resume_size: input.file.size,
    resume_storage_path: `local-idb://${id}`,
    message: input.message.trim(),
    privacy_accepted: input.privacyAccepted,
    status: 'New',
    created_at: new Date().toISOString(),
  };

  writeLocalApplications([record, ...existing]);
  return record;
}

// ============================================================================
// ADMIN AUTHENTICATION & MANAGEMENT API
// ============================================================================

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ email: string }> {
  const normalized = email.trim().toLowerCase();

  const attempt = await tryApiFetch('/api/admin/auth', {
    method: 'POST',
    body: JSON.stringify({ email: normalized, password }),
  });

  if (attempt.ok) {
    const data = (await attempt.response.json()) as {
      authenticated?: boolean;
      email?: string;
      token?: string;
      error?: string;
    };
    if (!attempt.response.ok || !data.authenticated || !data.email) {
      throw new Error(data.error || 'Invalid admin email or password.');
    }
    if (data.token) {
      setStoredAdminSession(data.email, data.token);
    }
    return { email: data.email };
  }

  // Local auth check
  const allowedEmails = new Set([
    'allysa.techaf@gmail.com',
    'admin@thekonggroup.my',
  ]);
  const allowedPasswords = new Set(['admin123', 'KongAdmin2026!']);
  if (!allowedEmails.has(normalized) || !allowedPasswords.has(password)) {
    throw new Error(
      'Invalid admin credentials. Please verify your authorized email and password.'
    );
  }

  const localToken = `local_${Date.now().toString(36)}`;
  setStoredAdminSession(normalized, localToken);
  return { email: normalized };
}

export async function logoutAdmin(): Promise<void> {
  await tryApiFetch('/api/admin/auth', { method: 'DELETE' });
  clearStoredAdminSession();
}

export async function fetchAdminVacancies(): Promise<Vacancy[]> {
  const attempt = await tryApiFetch('/api/admin/vacancies', { method: 'GET' });
  if (attempt.ok) {
    const data = (await attempt.response.json()) as {
      vacancies?: Vacancy[];
      error?: string;
    };
    if (!attempt.response.ok) {
      throw new Error(data.error || 'Failed to fetch vacancies.');
    }
    return data.vacancies || [];
  }

  return readLocalVacancies().sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
}

export async function createAdminVacancy(input: VacancyInput): Promise<Vacancy> {
  const attempt = await tryApiFetch('/api/admin/vacancies', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (attempt.ok) {
    const data = (await attempt.response.json()) as {
      vacancy?: Vacancy;
      error?: string;
    };
    if (!attempt.response.ok || !data.vacancy) {
      throw new Error(data.error || 'Failed to create vacancy.');
    }
    return data.vacancy;
  }

  const now = new Date().toISOString();
  const vacancy: Vacancy = {
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `vac_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ...input,
    created_at: now,
    updated_at: now,
  };
  const current = readLocalVacancies();
  writeLocalVacancies([vacancy, ...current]);
  return vacancy;
}

export async function updateAdminVacancy(
  id: string,
  updates: Partial<VacancyInput>
): Promise<Vacancy> {
  const attempt = await tryApiFetch('/api/admin/vacancies', {
    method: 'PATCH',
    body: JSON.stringify({ id, ...updates }),
  });
  if (attempt.ok) {
    const data = (await attempt.response.json()) as {
      vacancy?: Vacancy;
      error?: string;
    };
    if (!attempt.response.ok || !data.vacancy) {
      throw new Error(data.error || 'Failed to update vacancy.');
    }
    return data.vacancy;
  }

  const list = readLocalVacancies();
  let updatedItem: Vacancy | null = null;
  const next = list.map((item) => {
    if (item.id !== id) return item;
    updatedItem = {
      ...item,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    return updatedItem;
  });
  if (!updatedItem) {
    throw new Error('Vacancy not found.');
  }
  writeLocalVacancies(next);
  return updatedItem;
}

export async function deleteAdminVacancy(id: string): Promise<void> {
  const attempt = await tryApiFetch(
    `/api/admin/vacancies?id=${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
  if (attempt.ok) {
    if (!attempt.response.ok) {
      const data = (await attempt.response.json()) as { error?: string };
      throw new Error(data.error || 'Failed to delete vacancy.');
    }
    return;
  }

  const next = readLocalVacancies().filter((v) => v.id !== id);
  writeLocalVacancies(next);
}

export async function fetchAdminApplications(): Promise<JobApplication[]> {
  const attempt = await tryApiFetch('/api/admin/applications', {
    method: 'GET',
  });
  if (attempt.ok) {
    const data = (await attempt.response.json()) as {
      applications?: JobApplication[];
      error?: string;
    };
    if (!attempt.response.ok) {
      throw new Error(data.error || 'Failed to fetch applications.');
    }
    return data.applications || [];
  }

  return readLocalApplications().sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus
): Promise<JobApplication> {
  const attempt = await tryApiFetch('/api/admin/applications', {
    method: 'PATCH',
    body: JSON.stringify({ id, status }),
  });
  if (attempt.ok) {
    const data = (await attempt.response.json()) as {
      application?: JobApplication;
      error?: string;
    };
    if (!attempt.response.ok || !data.application) {
      throw new Error(data.error || 'Failed to update application status.');
    }
    return data.application;
  }

  const list = readLocalApplications();
  let updated: JobApplication | null = null;
  const next = list.map((item) => {
    if (item.id !== id) return item;
    updated = { ...item, status, updated_at: new Date().toISOString() };
    return updated;
  });
  if (!updated) {
    throw new Error('Application not found.');
  }
  writeLocalApplications(next);
  return updated;
}

export async function downloadAdminResume(
  application: JobApplication
): Promise<void> {
  const attempt = await tryApiFetch(
    `/api/admin/resume?id=${encodeURIComponent(application.id)}`,
    { method: 'GET' }
  );

  let blob: Blob | null = null;
  const filename = application.resume_filename || 'resume.pdf';

  if (attempt.ok) {
    if (!attempt.response.ok) {
      throw new Error('Unauthorized or resume unavailable.');
    }
    blob = await attempt.response.blob();
  } else {
    const localFile = await readLocalResumeBlob(application.id);
    if (!localFile) {
      throw new Error('Stored resume could not be located.');
    }
    blob = localFile.blob;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
