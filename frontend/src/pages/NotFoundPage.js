import { Link } from 'react-router-dom';
import PageShell from '../components/layout/PageShell';

export default function NotFoundPage() {
  return (
    <PageShell>
      <section className="not-found">
        <p className="not-found-code">404</p>
        <p className="muted">This page does not exist.</p>
        <Link to="/" className="btn btn-primary btn-big">
          Back to home
        </Link>
      </section>
    </PageShell>
  );
}
