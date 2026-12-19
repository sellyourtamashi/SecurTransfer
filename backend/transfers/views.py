import uuid
from datetime import timedelta
from pathlib import Path

from django.conf import settings
from django.contrib.auth.models import User
from django.http import FileResponse
from django.utils import timezone
from django.utils.crypto import get_random_string
from rest_framework import generics, mixins, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .crypto import IntegriteCompromise, chiffrer_fichier, dechiffrer_fichier
from .models import Fichier, LienTransfert
from .serializers import (
    FichierHistoriqueSerializer,
    FichierSerializer,
    LienTransfertSerializer,
    UserSerializer,
)

DUREE_VALIDITE = timedelta(days=7)
LONGUEUR_CLE = 10


def lien_est_mort(lien):
    return (
        lien.nb_telechargements_actuel >= lien.nb_telechargements_max
        or timezone.now() > lien.date_expiration
    )


class FichierViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = FichierSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Fichier.objects.filter(proprietaire=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        envoi = serializer.validated_data.pop('fichier_physique')

        mot_de_passe = get_random_string(length=LONGUEUR_CLE)
        nom_chiffre = f"{uuid.uuid4().hex}.enc"
        chemin_relatif = f"fichiers_securises/{nom_chiffre}"
        meta = chiffrer_fichier(envoi, Path(settings.MEDIA_ROOT) / chemin_relatif, mot_de_passe)

        fichier = serializer.save(
            proprietaire=request.user,
            nom_chiffre=nom_chiffre,
            taille=envoi.size,
            fichier_physique=chemin_relatif,
            **meta,
        )

        token = str(uuid.uuid4())
        lien = LienTransfert.objects.create(
            fichier=fichier,
            token_unique=token,
            date_expiration=timezone.now() + DUREE_VALIDITE,
        )

        lien.set_password(mot_de_passe)

        data = serializer.data
        data['lien_partage'] = f"{settings.FRONTEND_URL}/download/{token}"
        data['mot_de_passe'] = mot_de_passe

        headers = self.get_success_headers(serializer.data)
        return Response(data, status=status.HTTP_201_CREATED, headers=headers)

    def perform_destroy(self, instance):
        if instance.fichier_physique:
            instance.fichier_physique.delete(save=False)
        instance.delete()


class LienTransfertViewSet(mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = LienTransfert.objects.select_related('fichier')
    serializer_class = LienTransfertSerializer
    permission_classes = [AllowAny]
    lookup_field = 'token_unique'

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        data = self.get_serializer(instance).data
        data['nom_fichier'] = instance.fichier.nom_original
        data['taille'] = instance.fichier.taille
        data['est_protege'] = bool(instance.mot_de_passe)

        if not instance.mot_de_passe and instance.fichier.fichier_physique:
            data['url_telechargement'] = request.build_absolute_uri(
                instance.fichier.fichier_physique.url
            )

        return Response(data)

    @action(detail=True, methods=['post'])
    def verifier_mdp(self, request, token_unique=None):
        instance = self.get_object()
        mot_de_passe = request.data.get('mot_de_passe', '')

        if lien_est_mort(instance):
            return Response(
                {'succes': False, 'erreur': 'This link has expired or the file was deleted.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        if instance.est_vu:
            instance.nb_telechargements_actuel = instance.nb_telechargements_max
            instance.save()
            if instance.fichier.fichier_physique:
                instance.fichier.fichier_physique.delete(save=False)
            return Response(
                {
                    'succes': False,
                    'erreur': 'Security policy violation: the access key for this one-time link was already used. The file has been revoked and deleted.',
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        if not instance.verifier_password(mot_de_passe):
            return Response(
                {'succes': False, 'erreur': 'Incorrect key.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        instance.est_vu = True
        instance.save()

        url = request.build_absolute_uri(f'/api/liens/{instance.token_unique}/telecharger/')
        return Response({'succes': True, 'url_telechargement': url})

    @action(detail=True, methods=['post'])
    def telecharger(self, request, token_unique=None):
        instance = self.get_object()
        mot_de_passe = request.data.get('mot_de_passe', '')

        if lien_est_mort(instance):
            return Response({'erreur': 'Link expired or file deleted'}, status=status.HTTP_403_FORBIDDEN)

        if not instance.est_vu or not instance.verifier_password(mot_de_passe):
            return Response({'erreur': 'Incorrect key.'}, status=status.HTTP_403_FORBIDDEN)

        if not instance.fichier.fichier_physique:
            return Response({'erreur': 'File not found'}, status=status.HTTP_404_NOT_FOUND)

        fichier = instance.fichier
        chemin = fichier.fichier_physique.path

        if fichier.est_chiffre:
            try:
                contenu = dechiffrer_fichier(chemin, fichier, mot_de_passe)
            except IntegriteCompromise as erreur:
                return Response({'erreur': str(erreur)}, status=status.HTTP_409_CONFLICT)
        else:
            contenu = open(chemin, 'rb')

        instance.nb_telechargements_actuel += 1
        instance.save()

        return FileResponse(contenu, as_attachment=True, filename=fichier.nom_original)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = UserSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def historique_fichiers(request):
    fichiers = Fichier.objects.filter(proprietaire=request.user).order_by('-date_upload')

    for fichier in fichiers:
        lien = getattr(fichier, 'lien', None)
        if not lien:
            continue

        if timezone.now() > lien.date_expiration and lien.nb_telechargements_actuel < lien.nb_telechargements_max:
            lien.nb_telechargements_actuel = lien.nb_telechargements_max
            lien.save()

        if lien.nb_telechargements_actuel >= lien.nb_telechargements_max and fichier.fichier_physique:
            fichier.fichier_physique.delete(save=False)

    serializer = FichierHistoriqueSerializer(fichiers, many=True)
    return Response(serializer.data)
