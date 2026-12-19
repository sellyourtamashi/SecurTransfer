import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Download, FileText, FileX2, Lock, LockOpen } from 'lucide-react';
import { getLink, verifyKey } from '../api/transfers';
import PageShell from '../components/layout/PageShell';
import Field from '../components/ui/Field';
import { formatSize } from '../utils/format';
import { downloadToDisk } from '../utils/saveBlob';

const STEP = {
  checking: 'checking',
  locked: 'locked',
  unlocked: 'unlocked',
  done: 'done',
  gone: 'gone',
};

function Header({ icon: Icon, tone, title, children }) {
  return (
    <div className="dl-head">
      <span className={`dl-icon dl-icon-${tone}`} aria-hidden="true">
        <Icon size={26} />
      </span>
      <h1 className="dl-title">{title}</h1>
      {children && <p className="muted dl-text">{children}</p>}
    </div>
  );
}

function FileLine({ info }) {
  if (!info) return null;
  return (
    <div className="file-chip dl-file">
      <FileText size={20} aria-hidden="true" />
      <span className="file-chip-name">{info.nom_fichier}</span>
      <span className="file-chip-size">{formatSize(info.taille)}</span>
    </div>
  );
}

export default function DownloadPage() {
  const { token } = useParams();
  const [step, setStep] = useState(STEP.checking);
  const [info, setInfo] = useState(null);
  const [key, setKey] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getLink(token)
      .then((data) => {
        if (cancelled) return;
        setInfo(data);
        const dead =
          data.nb_telechargements_actuel >= data.nb_telechargements_max ||
          new Date(data.date_expiration) < new Date();
        setStep(dead ? STEP.gone : STEP.locked);
      })
      .catch(() => !cancelled && setStep(STEP.gone));
    return () => {
      cancelled = true;
    };
  }, [token]);

  const unlock = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await verifyKey(token, key.trim());
      if (data.succes) {
        setUrl(data.url_telechargement);
        setStep(STEP.unlocked);
      }
    } catch (err) {
      const status = err?.response?.status;
      const message = err?.response?.data?.erreur || '';
      if (status === 404 || message.includes('expired')) {
        setStep(STEP.gone);
      } else {
        setError(message || 'Incorrect key. Access denied.');
      }
    } finally {
      setBusy(false);
    }
  };

  const download = async () => {
    setBusy(true);
    try {
      await downloadToDisk(url, key.trim(), info?.nom_fichier);
      setStep(STEP.done);
    } catch {
      setStep(STEP.gone);
    } finally {
      setBusy(false);
    }
  };

  const actions = (
    <Link to="/" className="top-cta">
      Home
    </Link>
  );

  return (
    <PageShell actions={actions}>
      <section className="auth">
        <div className="auth-card sheet dl-card">
          {step === STEP.checking && <p className="dl-loading">Checking link…</p>}

          {step === STEP.gone && (
            <>
              <Header icon={FileX2} tone="red" title="This link no longer exists">
                The file has already been downloaded, has expired, or was deleted by the sender. It is no longer on our
                servers.
              </Header>
              <Link to="/" className="btn btn-line btn-wide">
                Back to home
              </Link>
            </>
          )}

          {step === STEP.locked && (
            <>
              <Header icon={Lock} tone="blue" title="A file is waiting for you">
                Enter the access key the sender gave you. Once it is accepted, the link cannot be opened again.
              </Header>
              <FileLine info={info} />
              <form className="form" onSubmit={unlock}>
                <Field
                  id="access-key"
                  label="Access key"
                  className="field-input field-mono"
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                  autoComplete="off"
                  spellCheck="false"
                  autoFocus
                  required
                />
                {error && <p className="alert">{error}</p>}
                <button type="submit" className="btn btn-primary btn-wide" disabled={busy}>
                  {busy ? 'Checking…' : 'Unlock'}
                </button>
              </form>
            </>
          )}

          {step === STEP.unlocked && (
            <>
              <Header icon={LockOpen} tone="green" title="Access granted">
                Download it now: this link cannot be opened again.
              </Header>
              <FileLine info={info} />
              <button type="button" className="btn btn-primary btn-wide" onClick={download} disabled={busy}>
                {busy ? 'Downloading…' : 'Download file'} <Download size={18} />
              </button>
            </>
          )}

          {step === STEP.done && (
            <>
              <Header icon={Check} tone="green" title="Download complete">
                The file is on your device. It no longer exists on the server.
              </Header>
              <Link to="/" className="btn btn-line btn-wide">
                Done
              </Link>
            </>
          )}
        </div>
      </section>
    </PageShell>
  );
}
