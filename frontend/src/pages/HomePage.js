import { Link } from 'react-router-dom';
import HeroStage from '../components/home/HeroStage';
import steps from '../components/home/steps';
import PageShell from '../components/layout/PageShell';
import Arrow from '../components/ui/Arrow';
import { isLoggedIn } from '../utils/session';

const NAV_LINKS = [
  { href: '#how', label: 'How it works' },
  { href: '#security', label: 'Security' },
];

const HIGHLIGHTS = [
  { value: 'AES-256', text: 'Every file is encrypted with AES-256-CBC using its own key.' },
  { value: 'PBKDF2', text: 'Zero-knowledge: keys are derived from the access key and never stored.' },
  { value: 'HMAC ×2', text: 'Integrity checked before and after decryption (SHA-256).' },
  { value: '1 download', text: 'One download per link, then the file is deleted.' },
];

const STACK = ['React', 'React Router', 'Axios', 'Django REST Framework', 'SimpleJWT', 'cryptography'];

export default function HomePage() {
  const loggedIn = isLoggedIn();
  const startPath = loggedIn ? '/transfert' : '/signup';

  const actions = loggedIn ? (
    <Link to="/transfert" className="top-cta">
      Dashboard
    </Link>
  ) : (
    <>
      <Link to="/login" className="top-link">
        Sign in
      </Link>
      <Link to="/signup" className="top-cta">
        Sign up
      </Link>
    </>
  );

  return (
    <PageShell links={NAV_LINKS} actions={actions} className="home">
      <header className="hero">
        <div className="hero-text">
          <p className="eyebrow">Final-year project · FS Tétouan · 2026</p>
          <h1 className="hero-title">SecurTransfer</h1>
          <p className="hero-subtitle">Encrypted, one-time file transfer</p>
          <p className="lead">
            Every file is encrypted as soon as it reaches the server. You get a link and an access key: the recipient
            downloads the file once, then it is deleted.
          </p>
          <div className="hero-actions">
            <Link to={startPath} className="btn btn-primary btn-big">
              Send a file <Arrow />
            </Link>
            {!loggedIn && (
              <Link to="/login" className="btn btn-line btn-big">
                Sign in
              </Link>
            )}
          </div>
        </div>
        <HeroStage />
      </header>

      <section className="sheet band-tint" id="how">
        <div className="sheet-head">
          <h2>How it works</h2>
        </div>
        <ol className="steps">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="step">
              <div className="step-head">
                <span className="step-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={1.5} />
                </span>
                <span className="step-num">0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="sheet band-navy" id="security">
        <div className="security-grid">
          <div>
            <h2 className="h-small">Security</h2>
            <ul className="highlights">
              {HIGHLIGHTS.map((item) => (
                <li key={item.value}>
                  <strong>{item.value}</strong>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="h-small">Tech stack</h2>
            <ul className="skills">
              {STACK.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="security-text">
              The server stores only a salt and a hash: without the access key, nobody can decrypt the file, not even
              an administrator. Every API route is protected with JWT.
            </p>
          </div>
        </div>
      </section>

      <section className="sheet band-tint cta" id="start">
        <div>
          <h2 className="cta-title">Ready to send a file?</h2>
          <p className="muted cta-sub">Create an account and share your first file in seconds.</p>
        </div>
        <Link to={startPath} className="btn btn-primary btn-big">
          Get started
        </Link>
      </section>
    </PageShell>
  );
}
