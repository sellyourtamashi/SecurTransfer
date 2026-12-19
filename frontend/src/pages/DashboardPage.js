import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteFile, uploadFile } from '../api/transfers';
import PageShell from '../components/layout/PageShell';
import HistoryPanel from '../components/transfer/HistoryPanel';
import ShareResult from '../components/transfer/ShareResult';
import UploadPanel from '../components/transfer/UploadPanel';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import useTransferHistory from '../hooks/useTransferHistory';
import { readError } from '../utils/errors';
import { clearSession, getUsername } from '../utils/session';

export default function DashboardPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const username = getUsername() || 'you';

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const logout = useCallback(() => {
    clearSession();
    navigate('/');
  }, [navigate]);

  const expired = useCallback(() => {
    clearSession();
    navigate('/login');
  }, [navigate]);

  const { files, loading, refresh } = useTransferHistory({ onUnauthorized: expired });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(0);
    try {
      setResult(await uploadFile(file, setProgress));
      refresh();
    } catch (error) {
      toast(readError(error, "Upload failed."));
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const resetTransfer = () => {
    setResult(null);
    setFile(null);
  };

  const closeModal = useCallback(() => setToDelete(null), []);

  const confirmDelete = async () => {
    const target = toDelete;
    setToDelete(null);
    try {
      await deleteFile(target.id);
      toast('File deleted.');
      refresh();
    } catch {
      toast('Could not delete this file.');
    }
  };

  const actions = (
    <>
      <span className="user-chip">
        <span className="user-avatar" aria-hidden="true">
          {username.charAt(0).toUpperCase()}
        </span>
        {username}
      </span>
      <button type="button" className="top-cta" onClick={logout}>
        Sign out
      </button>
    </>
  );

  return (
    <PageShell actions={actions} className="dashboard">
      <header className="dash-head">
        <h1>My transfers</h1>
        <p className="muted">Signed in as {username}</p>
      </header>

      <div className="dash-grid">
        <section className="sheet band-tint transfer">
          <h2 className="h-small">{result ? 'Ready to share' : 'New transfer'}</h2>
          {result ? (
            <ShareResult link={result.link} secret={result.key} onReset={resetTransfer} />
          ) : (
            <UploadPanel
              file={file}
              onFileChange={setFile}
              onUpload={handleUpload}
              uploading={uploading}
              progress={progress}
            />
          )}
        </section>

        <HistoryPanel files={files} loading={loading} onDelete={setToDelete} />
      </div>

      <Modal open={Boolean(toDelete)} title="Delete this file?" onClose={closeModal}>
        <p className="modal-text">
          <strong>{toDelete?.nom_original}</strong> will be permanently deleted and its link will stop working.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-danger" onClick={confirmDelete}>
            Yes, delete
          </button>
          <button type="button" className="btn btn-line" onClick={closeModal}>
            Cancel
          </button>
        </div>
      </Modal>
    </PageShell>
  );
}
