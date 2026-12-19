import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/auth';
import AuthCard from '../components/layout/AuthCard';
import PageShell from '../components/layout/PageShell';
import Field from '../components/ui/Field';
import { readError } from '../utils/errors';
import { clearSession, saveSession } from '../utils/session';

const EMPTY_FORM = { username: '', email: '', password: '' };

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      clearSession();
      const tokens = await register(form);
      saveSession(tokens, form.username);
      navigate('/transfert');
    } catch (err) {
      setError(readError(err, 'Could not create the account.'));
    } finally {
      setSubmitting(false);
    }
  };

  const actions = (
    <Link to="/login" className="top-cta">
      Sign in
    </Link>
  );

  return (
    <PageShell actions={actions}>
      <AuthCard
        title="Create an account"
        subtitle="Uploaded files are encrypted and deleted after download."
        footer={
          <>
            Already have an account? <Link to="/login">Sign in</Link>
          </>
        }
      >
        <form className="form" onSubmit={handleSubmit}>
          <Field
            id="username"
            label="Username"
            value={form.username}
            onChange={update('username')}
            autoComplete="username"
            autoFocus
            required
          />
          <Field
            id="email"
            label="Email address"
            type="email"
            value={form.email}
            onChange={update('email')}
            autoComplete="email"
            required
          />
          <Field
            id="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={update('password')}
            autoComplete="new-password"
            hint="At least 8 characters, not only numbers."
            required
          />
          {error && <p className="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-wide" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create account'}
          </button>
        </form>
      </AuthCard>
    </PageShell>
  );
}
