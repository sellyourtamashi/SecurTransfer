import { Link } from 'react-router-dom';

export default function Topbar({ links = [], children }) {
  return (
    <nav className="topbar" aria-label="Main navigation">
      <div className="brand">
        <img
          className="brand-school"
          src="/logo-universite.svg"
          alt="Abdelmalek Essaâdi University"
        />
        <span className="brand-divider" aria-hidden="true" />
        <Link to="/" className="logo">
          SecurTransfer<span>.</span>
        </Link>
      </div>
      {links.length > 0 && (
        <div className="top-links">
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </div>
      )}
      <div className="top-actions">{children}</div>
    </nav>
  );
}
