import uuid

from django.contrib.auth.hashers import check_password, make_password
from django.contrib.auth.models import User
from django.db import models


class Fichier(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nom_original = models.CharField(max_length=255)
    nom_chiffre = models.CharField(max_length=255)
    taille = models.BigIntegerField()
    format = models.CharField(max_length=50)
    date_upload = models.DateTimeField(auto_now_add=True)
    fichier_physique = models.FileField(upload_to='fichiers_securises/', null=True, blank=True)
    proprietaire = models.ForeignKey(User, on_delete=models.CASCADE, related_name='fichiers')
    sel = models.CharField(max_length=32, blank=True, default='')
    iv = models.CharField(max_length=32, blank=True, default='')
    hmac_chiffre = models.CharField(max_length=64, blank=True, default='')
    hmac_clair = models.CharField(max_length=64, blank=True, default='')

    @property
    def est_chiffre(self):
        return bool(self.sel)

    def __str__(self):
        return self.nom_original


class LienTransfert(models.Model):
    fichier = models.OneToOneField(Fichier, on_delete=models.CASCADE, related_name='lien')
    token_unique = models.CharField(max_length=100, unique=True)
    date_expiration = models.DateTimeField()
    mot_de_passe = models.CharField(max_length=128, null=True, blank=True)
    nb_telechargements_max = models.IntegerField(default=1)
    nb_telechargements_actuel = models.IntegerField(default=0)
    est_vu = models.BooleanField(default=False)

    def set_password(self, raw_password):
        if raw_password:
            self.mot_de_passe = make_password(raw_password)
            self.save()

    def verifier_password(self, raw_password):
        if not self.mot_de_passe:
            return True
        return check_password(raw_password, self.mot_de_passe)

    def __str__(self):
        return f"Link for {self.fichier.nom_original}"
