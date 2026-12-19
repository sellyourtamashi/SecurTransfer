import { FileText, KeyRound, Link2, ShieldCheck } from 'lucide-react';
import Badge from '../ui/Badge';

const FILES = [
  { name: 'rapport_final.pdf', meta: '2.4 MB · 2 min ago', status: 'active' },
  { name: 'contrat_signe.docx', meta: '310 KB · this morning', status: 'seen' },
  { name: 'photos_projet.zip', meta: '148 MB · yesterday', status: 'destroyed' },
];

export default function HeroStage() {
  return (
    <div className="preview" aria-hidden="true">
      <div className="preview-card">
        <div className="preview-head">
          <span className="preview-icon">
            <ShieldCheck size={20} />
          </span>
          <div>
            <p className="preview-title">Encrypted file</p>
            <p className="preview-sub">AES-256 · PBKDF2 · HMAC-SHA256</p>
          </div>
        </div>
        <p className="preview-label">
          <Link2 size={14} /> Download link
        </p>
        <p className="preview-mono">localhost:3000/download/8f3a2c…</p>
        <p className="preview-label">
          <KeyRound size={14} /> Access key
        </p>
        <p className="preview-key">Xk7pQ2mLw9</p>
      </div>

      <ul className="preview-list">
        {FILES.map((file) => (
          <li key={file.name} className={`preview-file is-${file.status}`}>
            <span className="preview-file-icon">
              <FileText size={18} />
            </span>
            <span className="preview-file-text">
              <strong>{file.name}</strong>
              <span>{file.meta}</span>
            </span>
            <Badge status={file.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}
