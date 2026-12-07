import React, { useEffect, useRef, useState } from 'react';
import {
  AVAILABLE_BRANDS,
  createAdminVacancy,
  deleteAdminVacancy,
  EMPLOYMENT_TYPES,
  fetchAdminVacancies,
  logoutAdmin,
  updateAdminVacancy,
} from '../services/careersApi';
import type {
  EmploymentType,
  Vacancy,
  VacancyInput,
  VacancyStatus,
} from '../types/careers';
import { CustomSelect } from './CustomSelect';

interface AdminDashboardProps {
  onSignedOut: () => void;
  onBackHome: () => void;
}

interface ToastState {
  id: number;
  message: string;
  exiting: boolean;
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

const STATUS_OPTIONS: { value: VacancyStatus; label: string }[] = [
  { value: 'published', label: 'Published (Live on /careers)' },
  { value: 'draft', label: 'Draft (Hidden from public)' },
  { value: 'closed', label: 'Closed' },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onSignedOut,
  onBackHome,
}) => {
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Vacancy create/edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<VacancyInput>(EMPTY_FORM);
  const [requirementsText, setRequirementsText] = useState('');
  const [savingVacancy, setSavingVacancy] = useState(false);

  const fadeTimerRef = useRef<number | null>(null);
  const clearTimerRef = useRef<number | null>(null);

  const clearToastTimers = () => {
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (clearTimerRef.current !== null) {
      window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
  };

  const dismissFeedback = () => {
    clearToastTimers();
    setToast((prev) => (prev ? { ...prev, exiting: true } : null));
    clearTimerRef.current = window.setTimeout(() => {
      setToast(null);
      clearTimerRef.current = null;
    }, 450);
  };

  const showFeedback = (message: string) => {
    clearToastTimers();
    setToast({ id: Date.now(), message, exiting: false });
    fadeTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev ? { ...prev, exiting: true } : null));
      fadeTimerRef.current = null;
    }, 3200);
    clearTimerRef.current = window.setTimeout(() => {
      setToast(null);
      clearTimerRef.current = null;
    }, 3650);
  };

  useEffect(() => {
    return () => clearToastTimers();
  }, []);

  const loadVacancies = async () => {
    setLoading(true);
    try {
      const list = await fetchAdminVacancies();
      setVacancies(list);
    } catch (err) {
      showFeedback(
        err instanceof Error ? err.message : 'Unable to refresh career vacancies.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVacancies();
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
    const cleanTitle = formState.title.trim();
    const cleanLocation = formState.outlet_location.trim();
    if (!cleanTitle || !cleanLocation) {
      showFeedback('Position title and outlet location are required.');
      return;
    }

    setSavingVacancy(true);
    const parsedReqs = requirementsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      const payload: VacancyInput = {
        ...formState,
        title: cleanTitle,
        outlet_location: cleanLocation,
        requirements: parsedReqs,
      };
      if (editingId) {
        await updateAdminVacancy(editingId, payload);
        showFeedback(`Updated vacancy "${cleanTitle}".`);
      } else {
        await createAdminVacancy(payload);
        showFeedback(`Created vacancy "${cleanTitle}" (${payload.status}).`);
      }
      resetForm();
      await loadVacancies();
    } catch (err) {
      showFeedback(
        err instanceof Error ? err.message : 'Failed to save vacancy.'
      );
    } finally {
      setSavingVacancy(false);
    }
  };

  const handleToggleStatus = async (v: Vacancy, nextStatus: VacancyStatus) => {
    try {
      await updateAdminVacancy(v.id, { status: nextStatus });
      showFeedback(`Vacancy "${v.title.trim()}" marked as ${nextStatus}.`);
      await loadVacancies();
    } catch (err) {
      showFeedback(
        err instanceof Error ? err.message : 'Unable to update vacancy status.'
      );
    }
  };

  const handleDeleteVacancy = async (v: Vacancy) => {
    try {
      await deleteAdminVacancy(v.id);
      if (editingId === v.id) resetForm();
      showFeedback(`Deleted vacancy "${v.title.trim()}".`);
      await loadVacancies();
    } catch (err) {
      showFeedback(
        err instanceof Error ? err.message : 'Unable to delete vacancy.'
      );
    }
  };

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
        </div>

        <div className="admin-portal__topbar-left">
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

          <span className="admin-status-badge admin-status-badge--published">
            {vacancies.length} {vacancies.length === 1 ? 'Vacancy' : 'Vacancies'}
          </span>
        </div>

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
              <CustomSelect
                id="vac-brand"
                value={formState.brand}
                placeholder="Select brand"
                options={AVAILABLE_BRANDS.map((b) => ({
                  value: b,
                  label: b,
                }))}
                onChange={(value) =>
                  setFormState((p) => ({ ...p, brand: value }))
                }
                ariaLabel="Brand"
                variant="form"
                allowEmpty={false}
              />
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
              <CustomSelect
                id="vac-type"
                value={formState.employment_type}
                placeholder="Select employment type"
                options={EMPLOYMENT_TYPES.map((t) => ({
                  value: t,
                  label: t,
                }))}
                onChange={(value) =>
                  setFormState((p) => ({
                    ...p,
                    employment_type: value as EmploymentType,
                  }))
                }
                ariaLabel="Employment Type"
                variant="form"
                allowEmpty={false}
              />
            </div>

            <div className="apply-form__field">
              <label htmlFor="vac-status" className="apply-form__label">
                Publish Status *
              </label>
              <CustomSelect
                id="vac-status"
                value={formState.status}
                placeholder="Select publish status"
                options={STATUS_OPTIONS}
                onChange={(value) =>
                  setFormState((p) => ({
                    ...p,
                    status: value as VacancyStatus,
                  }))
                }
                ariaLabel="Publish Status"
                variant="form"
                allowEmpty={false}
              />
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
      </main>

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`admin-toast${toast.exiting ? ' admin-toast--exiting' : ''}`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            className="admin-toast__close"
            onClick={dismissFeedback}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
};
