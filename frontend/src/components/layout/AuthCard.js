export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <section className="auth">
      <div className="auth-card sheet">
        <h1 className="auth-title">{title}</h1>
        {subtitle && <p className="muted auth-subtitle">{subtitle}</p>}
        {children}
        {footer && <p className="auth-footer">{footer}</p>}
      </div>
    </section>
  );
}
