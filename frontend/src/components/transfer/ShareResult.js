import { Check, Copy } from 'lucide-react';
import useClipboard from '../../hooks/useClipboard';

function CopyRow({ label, value, id, copied, onCopy, big = false }) {
  const done = copied === id;
  return (
    <div className="copy-row">
      <span className="copy-label">{label}</span>
      <button type="button" className={`copy-box${big ? ' copy-box-big' : ''}${done ? ' is-done' : ''}`} onClick={() => onCopy(value, id)}>
        <span className="copy-value">{value}</span>
        <span className="copy-icon">{done ? <Check size={18} /> : <Copy size={18} />}</span>
      </button>
    </div>
  );
}

export default function ShareResult({ link, secret, onReset }) {
  const { copied, copy } = useClipboard();

  return (
    <div className="share">
      <div className="share-head">
        <span className="share-check" aria-hidden="true">
          <Check size={22} strokeWidth={3} />
        </span>
        <div>
          <p className="share-title">File uploaded</p>
          <p className="muted share-sub">Send the link and the key through two different channels.</p>
        </div>
      </div>

      <CopyRow label="Download link" value={link} id="link" copied={copied} onCopy={copy} />
      <CopyRow label="Access key" value={secret} id="key" copied={copied} onCopy={copy} big />

      <p className="notice">This key will not be shown again. Copy it before leaving the page.</p>

      <button type="button" className="btn btn-line btn-wide" onClick={onReset}>
        New transfer
      </button>
    </div>
  );
}
