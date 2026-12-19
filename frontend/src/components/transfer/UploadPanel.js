import { useRef, useState } from 'react';
import { FileText, Plus, X } from 'lucide-react';
import { formatSize } from '../../utils/format';

export default function UploadPanel({ file, onFileChange, onUpload, uploading, progress }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) onFileChange(dropped);
  };

  const clear = () => {
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="upload">
      <label
        htmlFor="file-input"
        className={`dropzone${dragging ? ' is-dragging' : ''}${file ? ' has-file' : ''}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDrop={handleDrop}
      >
        <span className="plus" aria-hidden="true">
          <Plus size={28} strokeWidth={2.4} />
        </span>
        <span className="dropzone-title">{dragging ? 'Drop it here' : 'Drop a file'}</span>
        <span className="dropzone-sub">or click to browse · 2 GB max</span>
      </label>
      <input
        ref={inputRef}
        id="file-input"
        type="file"
        hidden
        onChange={(event) => onFileChange(event.target.files?.[0] || null)}
      />

      {file && (
        <div className="file-chip">
          <FileText size={20} aria-hidden="true" />
          <span className="file-chip-name">{file.name}</span>
          <span className="file-chip-size">{formatSize(file.size)}</span>
          {!uploading && (
            <button type="button" className="icon-btn" aria-label="Remove file" onClick={clear}>
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {uploading ? (
        <div className="progress" aria-live="polite">
          <div className="progress-head">
            <span>Uploading</span>
            <strong>{progress}%</strong>
          </div>
          <div className="progress-track">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
          <p className="progress-text">{progress < 100 ? 'Uploading file…' : 'Encrypting…'}</p>
        </div>
      ) : (
        <button type="button" className="btn btn-primary btn-wide" onClick={onUpload} disabled={!file}>
          Start transfer
        </button>
      )}
    </div>
  );
}
