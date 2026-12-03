import React, { useState } from 'react';
import { CRM_DASHBOARD_URL } from '../data/brands';
import {
  getStoredAdminSession,
  loginAdmin,
} from '../services/careersApi';
import { AdminDashboard } from './AdminDashboard';

interface AdminLoginPageProps {
  onBackHome: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onBackHome,
}) => {
  const existingSession = getStoredAdminSession();
  const [authenticatedEmail, setAuthenticatedEmail] = useState<string | null>(
    existingSession.authenticated ? existingSession.email : null
  );

  const [email, setEmail] = useState('allysa.techaf@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (authenticatedEmail) {
    return (
      <AdminDashboard
        adminEmail={authenticatedEmail}
        onSignedOut={() => setAuthenticatedEmail(null)}
        onBackHome={onBackHome}
      />
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your admin email and password to continue.');
      return;
    }

    setIsSubmitting(true);
    try {
      const session = await loginAdmin(email, password);
      setAuthenticatedEmail(session.email);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to authenticate admin credentials.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-portal">
      <header className="admin-portal__topbar">
        <button
          type="button"
          className="admin-portal__pill-btn"
          onClick={onBackHome}
        >
          ← Back to Website
        </button>

        <a
          href={CRM_DASHBOARD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="admin-portal__pill-btn"
        >
          CRM Dashboard ↗
        </a>
      </header>

      <main className="admin-login-shell" aria-labelledby="admin-login-heading">
        <img
          src="/assets/logo/the-kong-group-logo-white.png"
          width={807}
          height={487}
          alt="The Kong Group"
          className="admin-login-shell__logo"
          draggable={false}
        />

        <h1 id="admin-login-heading" className="admin-login-shell__title">
          ADMIN PORTAL
        </h1>
        <p className="admin-login-shell__sub">
          Authorised sign-in for managing published vacancies, candidate
          applications, and confidential resumes.
        </p>

        <form className="admin-login-shell__form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="admin-login-shell__error" role="alert">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="admin-login-shell__label">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@thekonggroup.my"
              className="admin-login-shell__input"
            />
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <label
                htmlFor="admin-password"
                className="admin-login-shell__label"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                style={{ fontSize: '11px', opacity: 0.72, marginBottom: '7px' }}
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </div>
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="admin-login-shell__input"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="admin-login-shell__submit"
          >
            {isSubmitting ? 'Signing In…' : 'Sign In to Admin Portal'}
          </button>
        </form>
      </main>
    </div>
  );
};
