import { FileText, Trash2 } from 'lucide-react';
import { formatDate, formatSize } from '../../utils/format';
import { transferStatus } from '../../utils/transferStatus';
import Badge from '../ui/Badge';

export default function HistoryPanel({ files, loading, onDelete }) {
  const activeCount = files.filter((file) => transferStatus(file) === 'active').length;

  return (
    <section className="sheet band-navy history">
      <header className="history-head">
        <div>
          <h2 className="h-small">Live tracking</h2>
          <p className="history-meta">
            {files.length} transfer{files.length === 1 ? '' : 's'} · {activeCount} active
          </p>
        </div>
      </header>

      {loading ? (
        <p className="history-empty">Loading…</p>
      ) : files.length === 0 ? (
        <p className="history-empty">No transfers yet.</p>
      ) : (
        <ul className="history-list">
          {files.map((file) => {
            const status = transferStatus(file);
            return (
              <li key={file.id} className={`history-item is-${status}`}>
                <span className="history-icon" aria-hidden="true">
                  <FileText size={18} />
                </span>
                <div className="history-info">
                  <span className="history-name" title={file.nom_original}>
                    {file.nom_original}
                  </span>
                  <span className="history-sub">
                    {formatSize(file.taille)} · {formatDate(file.date_upload)}
                  </span>
                </div>
                <Badge status={status} />
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  aria-label={`Delete ${file.nom_original}`}
                  title="Delete file"
                  onClick={() => onDelete(file)}
                >
                  <Trash2 size={17} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
