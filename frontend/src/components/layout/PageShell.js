import Footer from './Footer';
import Topbar from './Topbar';

export default function PageShell({ links, actions, className = '', children }) {
  return (
    <div className={`page ${className}`}>
      <Topbar links={links}>{actions}</Topbar>
      <main className="page-main">{children}</main>
      <Footer />
    </div>
  );
}
