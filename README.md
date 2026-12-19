# SecurTransfer

Encrypted, one-time file transfer. A file is encrypted as soon as it is uploaded, the app generates a link and an access key, the recipient downloads it once, then the file is deleted from the server. Links that are never used expire after 7 days.

Final-year project, Faculty of Sciences of Tétouan, 2026.

## Stack

- **Backend**: Python, Django, Django REST Framework, SimpleJWT, cryptography, SQLite
- **Frontend**: React, React Router, Axios

## Project structure

```
backend/
  core/                 settings, urls
  transfers/            models, serializers, views, urls, crypto, tests
frontend/
  src/
    api/                API calls (auth, transfers)
    components/
      home/             landing page
      layout/           top bar, footer, auth card
      transfer/         upload, share result, history
      ui/               fields, badge, modal, toast
    hooks/              clipboard, transfer history
    pages/              one page per route
    styles/             CSS split by section
    utils/              session, formatting, errors
```

## Running locally

Requires **Python 3.12+** and **Node.js 18+**.

### Backend (port 8000)

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

On macOS / Linux, activate the venv with `source venv/bin/activate`.

### Frontend (port 3000)

```bash
cd frontend
npm install
npm start
```

The app opens at http://localhost:3000.

## Encryption (zero-knowledge)

Implemented in `backend/transfers/crypto.py`. The server never stores a key that can decrypt a file.

**On upload**
1. A random 10-character access key, a salt and an IV are generated.
2. An AES-256 key and an HMAC key are derived from the access key with **PBKDF2-HMAC-SHA256** (600,000 iterations).
3. The file is encrypted with **AES-256-CBC** (PKCS7 padding) in 64 KB chunks and stored as `.enc`.
4. Two **HMAC-SHA256** tags are computed: one over the IV + ciphertext, one over the plaintext.
5. Only the salt, IV, HMAC tags and a PBKDF2 hash of the access key are saved. The access key is shown once to the sender, then discarded.

**On download**
1. The recipient sends the access key, which is checked against its hash.
2. The file keys are derived again from the access key and the salt.
3. The ciphertext HMAC is verified **before** decryption, the plaintext HMAC **after**.
4. If either check fails, the download is rejected (409).

Without the access key, the stored file cannot be decrypted, not even by an administrator with access to the server.

## Tests

```bash
cd backend
python manage.py test transfers
```

The tests check that files are unreadable on disk, that a round trip returns the exact original file, that a tampered file is rejected, that the server cannot decrypt without the access key, and that users cannot access each other's files.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/register/` | create an account |
| POST | `/api/token/` | sign in (JWT) |
| POST | `/api/fichiers/` | upload a file |
| DELETE | `/api/fichiers/<id>/` | delete a file |
| GET | `/api/mes-fichiers/` | user's transfer history |
| GET | `/api/liens/<token>/` | link details |
| POST | `/api/liens/<token>/verifier_mdp/` | verify the access key |
| POST | `/api/liens/<token>/telecharger/` | download the file |

## Environment variables (optional)

| Variable | Default |
| --- | --- |
| `DJANGO_SECRET_KEY` | development key |
| `DJANGO_DEBUG` | `True` |
| `FRONTEND_URL` | `http://localhost:3000` |
| `REACT_APP_API_URL` | `http://localhost:8000/api` |
