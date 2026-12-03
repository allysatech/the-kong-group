import React, { useEffect, useMemo, useState } from 'react';
import { CRM_DASHBOARD_URL } from '../data/brands';
import {
  APPLICATION_STATUSES,
  AVAILABLE_BRANDS,
  createAdminVacancy,
  deleteAdminVacancy,
  downloadAdminResume,
  EMPLOYMENT_TYPES,
  fetchAdminApplications,
  fetchAdminVacancies,
  logoutAdmin,
  updateAdminVacancy,
  updateApplicationStatus,
} from '../services/careersApi';
import type {
  ApplicationStatus,
  EmploymentType,
  JobApplication,
  Vacancy,
  VacancyInput,
  VacancyStatus,
} from '../types/careers';

interface AdminDashboardProps {
  adminEmail: string;
  onSignedOut: () => void;
  onBackHome: () => void;
}

const EMPTY_FORM: VacancyInput = {
  title: '',
  brand: 'Kingu Kongu',
  outlet_location: 'Kuala Lumpur',
  employment_type: 'Full-time',
  description: '',
  requirements: [],
  status: 'published',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminEmail,
  onSignedOut,
  onBackHome,
}) => {
  const [activeTab, setActiveTab] = useState<'vacancies' | 'applications'>(
    'vacancies'
  );
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  // Vacancy create/edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<VacancyInput>(EMPTY_FORM);
  const [requirementsText, setRequirementsText] = useState('');
  const [savingVacancy, setSavingVacancy] = useState(false);

  // Applicant search/filter state
  const [appQuery, setAppQuery] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState<string>('');
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [vList, aList] = await Promise.all([
        fetchAdminVacancies(),
        fetchAdminApplications(),
      ]);
      setVacancies(vList);
      setApplications(aList);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Unable to refresh admin data.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSignOut = async () => {
    await logoutAdmin();
    onSignedOut();
  };

  const resetForm = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setRequirementsText('');
  };

  const startEditVacancy = (v: Vacancy) => {
    setEditingId(v.id);
    setFormState({
      title: v.title,
      brand: v.brand,
      outlet_location: v.outlet_location,
      employment_type: v.employment_type,
      description: v.description,
      requirements: v.requirements,
      status: v.status,
    });
    setRequirementsText(v.requirements.join('\n'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVacancySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.outlet_location.trim()) {
      setFeedback('Position title and outlet location are required.');
      return;
    }

    setSavingVacancy(true);
    setFeedback('');
    const parsedReqs = requirementsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      const payload: VacancyInput = {
        ...formState,
        requirements: parsedReqs,
      };
      if (editingId) {
        await updateAdminVacancy(editingId, payload);
        setFeedback(`Updated vacancy "${payload.title}".`);
      } else {
        await createAdminVacancy(payload);
        setFeedback(`Created vacancy "${payload.title}" (${payload.status}).`);
      }
      resetForm();
      await loadAll();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Failed to save vacancy.'
      );
    } finally {
      setSavingVacancy(false);
    }
  };

  const handleToggleStatus = async (v: Vacancy, nextStatus: VacancyStatus) => {
    try {
      await updateAdminVacancy(v.id, { status: nextStatus });
      setFeedback(`Vacancy "${v.title}" marked as ${nextStatus}.`);
      await loadAll();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Unable to update vacancy status.'
      );
    }
  };

  const handleDeleteVacancy = async (v: Vacancy) => {
    try {
      await deleteAdminVacancy(v.id);
      if (editingId === v.id) resetForm();
      setFeedback(`Deleted vacancy "${v.title}".`);
      await loadAll();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Unable to delete vacancy.'
      );
    }
  };

  const handleAppStatusChange = async (
    app: JobApplication,
    nextStatus: ApplicationStatus
  ) => {
    try {
      const updated = await updateApplicationStatus(app.id, nextStatus);
      setApplications((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      if (selectedApp?.id === updated.id) {
        setSelectedApp(updated);
      }
      setFeedback(
        `Updated ${app.full_name}'s status to ${updated.status}.`
      );
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Unable to update status.'
      );
    }
  };

  const handleDownloadResume = async (app: JobApplication) => {
    try {
      await downloadAdminResume(app);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Resume download failed.'
      );
    }
  };

  const filteredApps = useMemo(() => {
    const q = appQuery.trim().toLowerCase();
    return applications.filter((a) => {
      if (q) {
        const hay = `${a.full_name} ${a.email} ${a.phone} ${a.position}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (appStatusFilter && a.status !== appStatusFilter) return false;
      return true;
    });
  }, [applications, appQuery, appStatusFilter]);

  return (
    <div className="admin-portal">
      <header className="admin-portal__topbar">
        <div className="admin-portal__topbar-left">
          <button
            type="button"
            className="admin-portal__pill-btn"
            onClick={onBackHome}
          >
            ← Back to Website
          </button>
          <span style={{ fontSize: '13px', opacity: 0.75 }}>
            Signed in as <strong>{adminEmail}</strong>
          </span>
        </div>

        <div className="admin-portal__topbar-left">
          <a
            href={CRM_DASHBOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="admin-portal__pill-btn"
          >
            Open CRM Dashboard ↗
          </a>
          <button
            type="button"
            className="admin-portal__pill-btn admin-portal__pill-btn--red"
            onClick={handleSignOut}
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="admin-workspace">
        <div className="admin-workspace__header">
          <div>
            <p style={{ fontSize: '12px', letterSpacing: '0.06em', opacity: 0.7 }}>
              THE KONG GROUP · ADMIN PORTAL
            </p>
            <h1 className="admin-workspace__title">CAREER MANAGEMENT</h1>
          </div>

          <div className="admin-workspace__tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'vacancies'}
              className={`admin-workspace__tab${
                activeTab === 'vacancies' ? ' admin-workspace__tab--active' : ''
              }`}
              onClick={() => setActiveTab('vacancies')}
            >
              Vacancies ({vacancies.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'applications'}
              className={`admin-workspace__tab${
                activeTab === 'applications'
                  ? ' admin-workspace__tab--active'
                  : ''
              }`}
              onClick={() => setActiveTab('applications')}
            >
              Applications ({applications.length})
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className="admin-panel-card"
            style={{ padding: '14px 20px', marginBottom: '20px' }}
            role="status"
          >
            {feedback}
          </div>
        )}

        {activeTab === 'vacancies' ? (
          <>
            {/* Create / Edit Vacancy Panel */}
            <section className="admin-panel-card" aria-label="Vacancy editor">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <h2
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '24px',
                  }}
                >
                  {editingId ? 'EDIT VACANCY' : 'CREATE VACANCY'}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    style={{
                      textDecoration: 'underline',
                      fontSize: '13px',
                    }}
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <form
                className="admin-vacancy-form"
                onSubmit={handleVacancySubmit}
              >
                <div className="apply-form__field">
                  <label htmlFor="vac-title" className="apply-form__label">
                    Position Title *
                  </label>
                  <input
                    id="vac-title"
                    type="text"
                    required
                    value={formState.title}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g. Restaurant Crew"
                    className="apply-form__input"
                  />
                </div>

                <div className="apply-form__field">
                  <label htmlFor="vac-brand" className="apply-form__label">
                    Brand *
                  </label>
                  <select
                    id="vac-brand"
                    value={formState.brand}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, brand: e.target.value }))
                    }
                    className="apply-form__input"
                  >
                    {AVAILABLE_BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="apply-form__field">
                  <label htmlFor="vac-location" className="apply-form__label">
                    Outlet Location *
                  </label>
                  <input
                    id="vac-location"
                    type="text"
                    required
                    value={formState.outlet_location}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        outlet_location: e.target.value,
                      }))
                    }
                    placeholder="e.g. Bukit Bintang, Kuala Lumpur"
                    className="apply-form__input"
                  />
                </div>

                <div className="apply-form__field">
                  <label htmlFor="vac-type" className="apply-form__label">
                    Employment Type *
                  </label>
                  <select
                    id="vac-type"
                    value={formState.employment_type}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        employment_type: e.target.value as EmploymentType,
                      }))
                    }
                    className="apply-form__input"
                  >
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="apply-form__field">
                  <label htmlFor="vac-status" className="apply-form__label">
                    Publish Status *
                  </label>
                  <select
                    id="vac-status"
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        status: e.target.value as VacancyStatus,
                      }))
                    }
                    className="apply-form__input"
                  >
                    <option value="published">Published (Live on /careers)</option>
                    <option value="draft">Draft (Hidden from public)</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div className="apply-form__field admin-vacancy-form__full">
                  <label htmlFor="vac-desc" className="apply-form__label">
                    Job Description *
                  </label>
                  <textarea
                    id="vac-desc"
                    required
                    value={formState.description}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Describe responsibilities and daily operations..."
                    className="apply-form__textarea"
                  />
                </div>

                <div className="apply-form__field admin-vacancy-form__full">
                  <label htmlFor="vac-reqs" className="apply-form__label">
                    Requirements (one per line)
                  </label>
                  <textarea
                    id="vac-reqs"
                    value={requirementsText}
                    onChange={(e) => setRequirementsText(e.target.value)}
                    placeholder="Passion for hospitality&#10;Strong communication and teamwork"
                    className="apply-form__textarea"
                  />
                </div>

                <div className="admin-vacancy-form__full">
                  <button
                    type="submit"
                    disabled={savingVacancy}
                    className="apply-form__submit"
                    style={{ maxWidth: '300px' }}
                  >
                    {savingVacancy
                      ? 'Saving…'
                      : editingId
                        ? 'Save Vacancy Changes'
                        : 'Create Vacancy'}
                  </button>
                </div>
              </form>
            </section>

            {/* Vacancy Directory */}
            <section className="admin-panel-card admin-panel-card--dark">
              <h2
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '24px',
                }}
              >
                ALL VACANCIES
              </h2>

              {loading ? (
                <p style={{ marginTop: '14px', opacity: 0.7 }}>Loading…</p>
              ) : vacancies.length === 0 ? (
                <p style={{ marginTop: '14px', opacity: 0.7 }}>
                  No vacancies created yet. Use the form above to publish a
                  position.
                </p>
              ) : (
                <div className="admin-table-list">
                  {vacancies.map((v) => (
                    <article key={v.id} className="admin-item-card">
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <h3 style={{ fontSize: '18px' }}>{v.title}</h3>
                          <span
                            className={`admin-status-badge${
                              v.status === 'published'
                                ? ' admin-status-badge--published'
                                : v.status === 'closed'
                                  ? ' admin-status-badge--closed'
                                  : ''
                            }`}
                          >
                            {v.status}
                          </span>
                        </div>
                        <p style={{ fontSize: '13.5px', opacity: 0.75, marginTop: '4px' }}>
                          {v.brand} · {v.outlet_location} · {v.employment_type}
                        </p>
                      </div>

                      <div className="admin-item-actions">
                        <button
                          type="button"
                          className="admin-small-btn"
                          onClick={() => startEditVacancy(v)}
                        >
                          Edit
                        </button>
                        {v.status !== 'published' && (
                          <button
                            type="button"
                            className="admin-small-btn"
                            onClick={() => handleToggleStatus(v, 'published')}
                          >
                            Publish
                          </button>
                        )}
                        {v.status === 'published' && (
                          <button
                            type="button"
                            className="admin-small-btn"
                            onClick={() => handleToggleStatus(v, 'draft')}
                          >
                            Unpublish
                          </button>
                        )}
                        {v.status !== 'closed' && (
                          <button
                            type="button"
                            className="admin-small-btn"
                            onClick={() => handleToggleStatus(v, 'closed')}
                          >
                            Close
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-small-btn admin-small-btn--danger"
                          onClick={() => handleDeleteVacancy(v)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <section className="admin-panel-card admin-panel-card--dark">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '14px',
                alignItems: 'center',
              }}
            >
              <h2
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '24px',
                }}
              >
                SUBMITTED APPLICATIONS
              </h2>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <input
                  type="search"
                  value={appQuery}
                  onChange={(e) => setAppQuery(e.target.value)}
                  placeholder="Search applicants..."
                  className="admin-login-shell__input"
                  style={{ width: '240px', minHeight: '38px' }}
                />
                <select
                  value={appStatusFilter}
                  onChange={(e) => setAppStatusFilter(e.target.value)}
                  className="admin-login-shell__input"
                  style={{ width: '170px', minHeight: '38px', backgroundColor: '#000' }}
                >
                  <option value="">All statuses</option>
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <p style={{ marginTop: '16px', opacity: 0.7 }}>Loading…</p>
            ) : filteredApps.length === 0 ? (
              <p style={{ marginTop: '16px', opacity: 0.7 }}>
                No submitted applications match the current filter.
              </p>
            ) : (
              <div className="admin-table-list">
                {filteredApps.map((app) => (
                  <article key={app.id} className="admin-item-card">
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <h3 style={{ fontSize: '18px' }}>{app.full_name}</h3>
                        <span className="admin-status-badge">{app.status}</span>
                      </div>
                      <p style={{ fontSize: '13.5px', opacity: 0.78, marginTop: '4px' }}>
                        {app.position} · {app.email} · {app.phone}
                      </p>
                      <p style={{ fontSize: '12px', opacity: 0.6, marginTop: '4px' }}>
                        Resume: {app.resume_filename} (
                        {Math.max(1, Math.round(app.resume_size / 1024))} KB) ·{' '}
                        {new Date(app.created_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="admin-item-actions">
                      <select
                        aria-label={`Status for ${app.full_name}`}
                        value={app.status}
                        onChange={(e) =>
                          handleAppStatusChange(
                            app,
                            e.target.value as ApplicationStatus
                          )
                        }
                        className="admin-login-shell__input"
                        style={{
                          width: '142px',
                          minHeight: '36px',
                          backgroundColor: '#000000',
                        }}
                      >
                        {APPLICATION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="admin-small-btn"
                        onClick={() =>
                          setSelectedApp((prev) =>
                            prev?.id === app.id ? null : app
                          )
                        }
                      >
                        {selectedApp?.id === app.id ? 'Hide Details' : 'Details'}
                      </button>

                      <button
                        type="button"
                        className="admin-small-btn"
                        onClick={() => handleDownloadResume(app)}
                      >
                        Download Resume ↓
                      </button>
                    </div>

                    {selectedApp?.id === app.id && (
                      <div
                        style={{
                          width: '100%',
                          paddingTop: '14px',
                          borderTop: '1px solid rgba(255,255,255,0.14)',
                          fontSize: '13.5px',
                          lineHeight: 1.55,
                        }}
                      >
                        <p>
                          <strong>Candidate Message:</strong>{' '}
                          {app.message || 'No optional message provided.'}
                        </p>
                        <p style={{ marginTop: '6px', opacity: 0.75 }}>
                          <strong>Privacy Notice Accepted:</strong>{' '}
                          {app.privacy_accepted ? 'Yes' : 'No'}
                        </p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
