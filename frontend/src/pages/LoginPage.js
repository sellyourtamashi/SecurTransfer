import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import AuthCard from '../components/layout/AuthCard';
import PageShell from '../components/layout/PageShell';
import Field from '../components/ui/Field';
import { saveSession } from '../utils/session';

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const tokens = await login(username, password);
      saveSession(tokens, username);
      navigate('/transfert');
    } catch {
      setError("Incorrect username or password.");
    } finally {
      setSubmitting(false);
    }
  };

  const actions = (
    <Link to="/signup" className="top-cta">
      S'inscrire
    </Link>
  );

  return (
    <PageShell actions={actions}>
      <AuthCard
        title="Sign in"
        subtitle="Access your transfer space."
        footer={
          <>
            New here? <Link to="/signup">Create an account</Link>
          </>
        }
      >
        <form className="form" onSubmit={handleSubmit}>
          <Field
            id="username"
            label="Username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            autoFocus
            required
          />
          <Field
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
          {error && <p className="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-wide" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </AuthCard>
    </PageShell>
  );
}
