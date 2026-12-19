import shutil
import tempfile
from pathlib import Path

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

from .crypto import IntegriteCompromise, dechiffrer_fichier
from .models import Fichier, LienTransfert

CONTENU = b'Rapport confidentiel SecurTransfer. ' * 5000

DOSSIER_TEST = tempfile.mkdtemp()


@override_settings(MEDIA_ROOT=str(Path(DOSSIER_TEST) / 'media'))
class ChiffrementTests(APITestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(DOSSIER_TEST, ignore_errors=True)

    def setUp(self):
        self.user = User.objects.create_user('adib', password='Tamashi!2026x')
        self.client.force_authenticate(self.user)

    def envoyer(self, contenu=CONTENU, nom='rapport.pdf'):
        reponse = self.client.post(
            '/api/fichiers/',
            {
                'fichier_physique': SimpleUploadedFile(nom, contenu),
                'nom_original': nom,
                'taille': len(contenu),
                'format': 'pdf',
            },
            format='multipart',
        )
        self.assertEqual(reponse.status_code, 201)
        token = reponse.data['lien_partage'].rsplit('/', 1)[-1]
        return token, reponse.data['mot_de_passe']

    def telecharger(self, token, cle):
        self.client.force_authenticate(None)
        reponse = self.client.post(f'/api/liens/{token}/verifier_mdp/', {'mot_de_passe': cle})
        self.assertEqual(reponse.status_code, 200)
        return self.client.post(f'/api/liens/{token}/telecharger/', {'mot_de_passe': cle})

    def test_le_fichier_est_chiffre_sur_le_disque(self):
        token, _ = self.envoyer()
        fichier = LienTransfert.objects.get(token_unique=token).fichier
        sur_disque = Path(fichier.fichier_physique.path).read_bytes()

        self.assertTrue(fichier.est_chiffre)
        self.assertTrue(fichier.fichier_physique.name.endswith('.enc'))
        self.assertNotIn(b'Rapport confidentiel', sur_disque)
        self.assertEqual(len(sur_disque) % 16, 0)

    def test_aller_retour_donne_le_fichier_original(self):
        token, cle = self.envoyer()
        reponse = self.telecharger(token, cle)

        self.assertEqual(reponse.status_code, 200)
        self.assertEqual(b''.join(reponse.streaming_content), CONTENU)
        self.assertIn('rapport.pdf', reponse['Content-Disposition'])

    def test_petit_fichier_avec_rembourrage(self):
        token, cle = self.envoyer(contenu=b'salut', nom='mini.txt')
        reponse = self.telecharger(token, cle)
        self.assertEqual(b''.join(reponse.streaming_content), b'salut')

    def test_un_fichier_modifie_est_refuse(self):
        token, cle = self.envoyer()
        chemin = Path(LienTransfert.objects.get(token_unique=token).fichier.fichier_physique.path)
        donnees = bytearray(chemin.read_bytes())
        donnees[100] ^= 0xFF
        chemin.write_bytes(bytes(donnees))

        reponse = self.telecharger(token, cle)
        self.assertEqual(reponse.status_code, 409)

    def test_deux_fichiers_ont_des_cles_differentes(self):
        premier, _ = self.envoyer()
        second, _ = self.envoyer()
        a = LienTransfert.objects.get(token_unique=premier).fichier
        b = LienTransfert.objects.get(token_unique=second).fichier
        self.assertNotEqual(a.sel, b.sel)
        self.assertNotEqual(a.iv, b.iv)

    def test_sans_la_cle_le_serveur_ne_peut_pas_dechiffrer(self):
        token, cle = self.envoyer()
        fichier = LienTransfert.objects.get(token_unique=token).fichier
        with self.assertRaises(IntegriteCompromise):
            dechiffrer_fichier(fichier.fichier_physique.path, fichier, 'MauvaiseCle')
        contenu = dechiffrer_fichier(fichier.fichier_physique.path, fichier, cle).read()
        self.assertEqual(contenu, CONTENU)

    def test_telechargement_sans_cle_refuse(self):
        token, cle = self.envoyer()
        self.client.force_authenticate(None)
        self.client.post(f'/api/liens/{token}/verifier_mdp/', {'mot_de_passe': cle})
        reponse = self.client.post(f'/api/liens/{token}/telecharger/', {'mot_de_passe': ''})
        self.assertEqual(reponse.status_code, 403)

    def test_un_seul_telechargement(self):
        token, cle = self.envoyer()
        self.telecharger(token, cle)
        second = self.client.post(f'/api/liens/{token}/telecharger/', {'mot_de_passe': cle})
        self.assertEqual(second.status_code, 403)

    def test_le_hash_de_la_cle_n_est_jamais_expose(self):
        token, _ = self.envoyer()
        self.client.force_authenticate(None)
        lien = self.client.get(f'/api/liens/{token}/')
        self.assertNotIn('mot_de_passe', lien.data)

        self.client.force_authenticate(self.user)
        historique = self.client.get('/api/mes-fichiers/')
        self.assertNotIn('mot_de_passe', historique.data[0]['lien'])
        self.assertNotIn('sel', historique.data[0])


class PermissionTests(APITestCase):
    def setUp(self):
        self.adib = User.objects.create_user('adib', password='Tamashi!2026x')
        self.autre = User.objects.create_user('autre', password='Tamashi!2026x')
        self.fichier = Fichier.objects.create(
            nom_original='a.txt', nom_chiffre='a.enc', taille=1, format='txt', proprietaire=self.adib
        )

    def test_liste_des_liens_interdite(self):
        self.assertEqual(self.client.get('/api/liens/').status_code, 404)

    def test_envoi_sans_connexion_refuse(self):
        self.assertEqual(self.client.get('/api/fichiers/').status_code, 401)

    def test_impossible_de_supprimer_le_fichier_d_un_autre(self):
        self.client.force_authenticate(self.autre)
        reponse = self.client.delete(f'/api/fichiers/{self.fichier.id}/')
        self.assertEqual(reponse.status_code, 404)
        self.assertTrue(Fichier.objects.filter(id=self.fichier.id).exists())

    def test_mot_de_passe_faible_refuse(self):
        reponse = self.client.post(
            '/api/register/', {'username': 'test', 'email': 't@t.com', 'password': '123'}
        )
        self.assertEqual(reponse.status_code, 400)
        self.assertIn('password', reponse.data)
