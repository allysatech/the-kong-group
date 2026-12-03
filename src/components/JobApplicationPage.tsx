import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchPublishedVacancies,
  submitJobApplication,
  validateResumeClientFile,
} from '../services/careersApi';
import type { Vacancy } from '../types/careers';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapSetup';

interface JobApplicationPageProps {
  search: string;
  onNavigate: (path: string, sectionId?: string) => void;
}

const GENERAL_PREFERRED_POSITIONS = [
  'Restaurant Crew',
  'Kitchen Crew',
  'Outlet Supervisor',
  'Outlet Manager',
  'Service & Hospitality Crew',
  'Culinary Intern / Management Trainee',
  'Corporate / Head Office Support',
];

export const JobApplicationPage: React.FC<JobApplicationPageProps> = ({
  search,
  onNavigate,
}) => {
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const vacancyId = params.get('vacancyId');

  const [vacancy, setVacancy] = useState<Vacancy | null>(null);
  const [loadingVacancy, setLoadingVacancy] = useState<boolean>(
    Boolean(vacancyId)
  );

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [position, setPosition] = useState('');
  const [message, setMessage] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const pageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!vacancyId) {
      setVacancy(null);
      setLoadingVacancy(false);
      return;
    }

    let active = true;
    setLoadingVacancy(true);
    fetchPublishedVacancies()
      .then((list) => {
        if (!active) return;
        const found = list.find((v) => v.id === vacancyId) || null;
        setVacancy(found);
        if (found) {
          setPosition(found.title);
        }
      })
      .catch(() => {
        if (active) setVacancy(null);
      })
      .finally(() => {
        if (active) setLoadingVacancy(false);
      });

    return () => {
      active = false;
    };
  }, [vacancyId]);

  useEffect(() => {
    if (prefersReducedMotion() || !pageRef.current) return;
    const gsap = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.from('.apply-page__info, .apply-page__form-col', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFileError('');
    setFormError('');
    if (!file) {
      setResumeFile(null);
      return;
    }

    const check = await validateResumeClientFile(file);
    if (!check.ok) {
      setResumeFile(null);
      setFileError(check.error);
      e.target.value = '';
      return;
    }

    setResumeFile(file);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');

    if (!fullName.trim() || !phone.trim() || !email.trim() || !position.trim()) {
      setFormError('Please fill in all required fields before submitting.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!resumeFile) {
      setFormError('Please attach your resume in PDF or DOCX format.');
      return;
    }

    if (!privacyAccepted) {
      setFormError(
        'Please acknowledge the Privacy Notice for recruitment purposes.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await submitJobApplication({
        vacancyId: vacancy ? vacancy.id : null,
        fullName,
        phone,
        email,
        position,
        message,
        privacyAccepted,
        file: resumeFile,
      });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      // Do not clear form if submission fails
      setFormError(
        err instanceof Error
          ? err.message
          : 'Submission failed. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main ref={pageRef} className="page-shell apply-page">
      <div className="apply-page__grid">
        {/* Left Column: Job Information */}
        <aside className="apply-page__info" aria-label="Role overview">
          <button
            type="button"
            className="apply-page__back-btn"
            onClick={() => onNavigate('/careers')}
          >
            <span aria-hidden="true">←</span>
            <span>Back to Careers</span>
          </button>

          <h1 className="apply-page__mobile-heading">APPLICATION</h1>

          {loadingVacancy ? (
            <p className="apply-page__overview-copy">Loading job details…</p>
          ) : vacancy ? (
            <>
              <h2 className="apply-page__role-title">{vacancy.title}</h2>

              <div className="apply-page__meta-pills">
                <span className="apply-page__meta-pill">{vacancy.brand}</span>
                <span className="apply-page__meta-pill">
                  {vacancy.outlet_location}
                </span>
                <span className="apply-page__meta-pill">
                  {vacancy.employment_type}
                </span>
              </div>

              <p className="apply-page__meta-line-mobile">
                {vacancy.brand} / {vacancy.outlet_location} /{' '}
                {vacancy.employment_type}
              </p>

              <h3 className="apply-page__overview-heading">Role Overview</h3>
              <p className="apply-page__overview-copy">
                {vacancy.description}
              </p>

              {vacancy.requirements.length > 0 && (
                <>
                  <h3 className="apply-page__overview-heading">Requirements</h3>
                  <ul className="apply-page__requirements">
                    {vacancy.requirements.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </>
              )}
            </>
          ) : (
            <>
              <h2 className="apply-page__role-title">General Application</h2>

              <div className="apply-page__meta-pills">
                <span className="apply-page__meta-pill">The Kong Group</span>
                <span className="apply-page__meta-pill">All Brands</span>
                <span className="apply-page__meta-pill">Talent Pool</span>
              </div>

              <p className="apply-page__meta-line-mobile">
                The Kong Group / Malaysia / General Talent Pool
              </p>

              <h3 className="apply-page__overview-heading">Role Overview</h3>
              <p className="apply-page__overview-copy">
                Interested in joining Kingu Kongu, Kingu Ramen, Lucky Kong or
                Double Cheese Please? Select your preferred position and submit
                your resume so our recruitment team can reach out when a matching
                opportunity opens.
              </p>
            </>
          )}
        </aside>

        {/* Right Column: Application Form */}
        <section className="apply-page__form-col" aria-label="Application form">
          <h1 className="apply-page__form-heading">APPLICATION</h1>
          <p className="apply-page__form-sub">
            Complete your application below.
          </p>

          {submitted ? (
            <div className="apply-success-card" role="status">
              <span className="apply-success-card__badge">
                APPLICATION RECEIVED
              </span>
              <h2 className="apply-success-card__title">
                Thank you for applying, {fullName}.
              </h2>
              <p className="apply-success-card__desc">
                Your application for <strong>{position}</strong> and your resume{' '}
                (<strong>{resumeFile?.name}</strong>) have been securely stored.
                Our authorised recruitment team will review your profile and
                contact shortlisted candidates directly.
              </p>
              <div className="apply-success-card__actions">
                <button
                  type="button"
                  className="apply-success-card__btn"
                  onClick={() => onNavigate('/careers')}
                >
                  Back to Open Positions
                </button>
                <button
                  type="button"
                  className="apply-success-card__btn apply-success-card__btn--ghost"
                  onClick={() => onNavigate('/', 'home')}
                >
                  Return to Home
                </button>
              </div>
            </div>
          ) : (
            <form className="apply-form" onSubmit={handleSubmit} noValidate>
              {formError && (
                <div className="apply-form__error" role="alert">
                  {formError}
                </div>
              )}

              <div className="apply-form__row-2">
                <div className="apply-form__field">
                  <label htmlFor="apply-fullname" className="apply-form__label">
                    Full Name *
                  </label>
                  <input
                    id="apply-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="apply-form__input"
                  />
                </div>

                <div className="apply-form__field">
                  <label htmlFor="apply-phone" className="apply-form__label">
                    Phone Number *
                  </label>
                  <input
                    id="apply-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className="apply-form__input"
                  />
                </div>
              </div>

              <div className="apply-form__row-2">
                <div className="apply-form__field">
                  <label htmlFor="apply-email" className="apply-form__label">
                    Email Address *
                  </label>
                  <input
                    id="apply-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="apply-form__input"
                  />
                </div>

                <div className="apply-form__field">
                  <label htmlFor="apply-position" className="apply-form__label">
                    Position *
                  </label>
                  {vacancy ? (
                    <input
                      id="apply-position"
                      type="text"
                      required
                      readOnly
                      value={position}
                      className="apply-form__input"
                    />
                  ) : (
                    <select
                      id="apply-position"
                      required
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      className="apply-form__input"
                    >
                      <option value="">Select a preferred position</option>
                      {GENERAL_PREFERRED_POSITIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="apply-form__field">
                <label htmlFor="apply-resume" className="apply-form__label">
                  Upload Resume *
                </label>
                <div
                  className={`apply-upload-box${
                    resumeFile ? ' apply-upload-box--has-file' : ''
                  }`}
                >
                  <input
                    id="apply-resume"
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    required
                    onChange={handleFileChange}
                    className="apply-upload-box__input"
                  />
                  <span className="apply-upload-box__title">
                    {resumeFile
                      ? resumeFile.name
                      : 'Tap or click to upload your resume'}
                  </span>
                  <span className="apply-upload-box__sub">
                    {resumeFile
                      ? `${Math.max(1, Math.round(resumeFile.size / 1024))} KB · Ready for secure submission`
                      : 'PDF or DOCX (Max 5 MB)'}
                  </span>
                </div>
                {fileError && (
                  <p className="apply-form__error" role="alert">
                    {fileError}
                  </p>
                )}
              </div>

              <div className="apply-form__field">
                <label htmlFor="apply-message" className="apply-form__label">
                  Message (Optional)
                </label>
                <textarea
                  id="apply-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter a message or relevant hospitality experience"
                  className="apply-form__textarea"
                />
              </div>

              <label className="apply-form__checkbox-row">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="apply-form__checkbox"
                />
                <span>
                  I agree to the Privacy Notice for recruitment purposes.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="apply-form__submit"
              >
                {submitting ? 'Submitting Application…' : 'Submit Application'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
};
