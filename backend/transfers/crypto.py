import base64
import hashlib
import hmac
import os
import tempfile

from cryptography.hazmat.primitives import padding
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

TAILLE_CLE = 32
TAILLE_IV = 16
TAILLE_SEL = 16
TAILLE_BLOC = 64 * 1024
ITERATIONS = 600_000


class IntegriteCompromise(Exception):
    pass


def _b64(data):
    return base64.b64encode(data).decode()


def _unb64(text):
    return base64.b64decode(text.encode())


def deriver_cles(cle_acces, sel):
    materiel = hashlib.pbkdf2_hmac('sha256', cle_acces.encode(), sel, ITERATIONS, dklen=TAILLE_CLE * 2)
    return materiel[:TAILLE_CLE], materiel[TAILLE_CLE:]


def chiffrer_fichier(source, destination, cle_acces):
    sel = os.urandom(TAILLE_SEL)
    iv = os.urandom(TAILLE_IV)
    cle_aes, cle_hmac = deriver_cles(cle_acces, sel)

    chiffreur = Cipher(algorithms.AES(cle_aes), modes.CBC(iv)).encryptor()
    rembourrage = padding.PKCS7(algorithms.AES.block_size).padder()
    mac_clair = hmac.new(cle_hmac, digestmod=hashlib.sha256)
    mac_chiffre = hmac.new(cle_hmac, iv, digestmod=hashlib.sha256)

    destination.parent.mkdir(parents=True, exist_ok=True)
    with open(destination, 'wb') as sortie:
        for morceau in source.chunks(TAILLE_BLOC):
            mac_clair.update(morceau)
            bloc = chiffreur.update(rembourrage.update(morceau))
            mac_chiffre.update(bloc)
            sortie.write(bloc)
        bloc = chiffreur.update(rembourrage.finalize()) + chiffreur.finalize()
        mac_chiffre.update(bloc)
        sortie.write(bloc)

    return {
        'sel': _b64(sel),
        'iv': _b64(iv),
        'hmac_chiffre': mac_chiffre.hexdigest(),
        'hmac_clair': mac_clair.hexdigest(),
    }


def _lire_par_blocs(fichier):
    while True:
        bloc = fichier.read(TAILLE_BLOC)
        if not bloc:
            break
        yield bloc


def dechiffrer_fichier(chemin, fichier, cle_acces):
    cle_aes, cle_hmac = deriver_cles(cle_acces, _unb64(fichier.sel))
    iv = _unb64(fichier.iv)

    mac_chiffre = hmac.new(cle_hmac, iv, digestmod=hashlib.sha256)
    with open(chemin, 'rb') as entree:
        for bloc in _lire_par_blocs(entree):
            mac_chiffre.update(bloc)
    if not hmac.compare_digest(mac_chiffre.hexdigest(), fichier.hmac_chiffre):
        raise IntegriteCompromise('The encrypted file has been modified or the key is wrong.')

    dechiffreur = Cipher(algorithms.AES(cle_aes), modes.CBC(iv)).decryptor()
    retrait = padding.PKCS7(algorithms.AES.block_size).unpadder()
    mac_clair = hmac.new(cle_hmac, digestmod=hashlib.sha256)
    sortie = tempfile.TemporaryFile()

    with open(chemin, 'rb') as entree:
        for bloc in _lire_par_blocs(entree):
            clair = retrait.update(dechiffreur.update(bloc))
            mac_clair.update(clair)
            sortie.write(clair)
        clair = retrait.update(dechiffreur.finalize()) + retrait.finalize()
        mac_clair.update(clair)
        sortie.write(clair)

    if not hmac.compare_digest(mac_clair.hexdigest(), fichier.hmac_clair):
        sortie.close()
        raise IntegriteCompromise('The decrypted content does not match the uploaded file.')

    sortie.seek(0)
    return sortie
