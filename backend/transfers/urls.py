from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import FichierViewSet, LienTransfertViewSet, historique_fichiers

router = DefaultRouter()
router.register(r'fichiers', FichierViewSet, basename='fichier')
router.register(r'liens', LienTransfertViewSet, basename='lien')

urlpatterns = [
    path('', include(router.urls)),
    path('mes-fichiers/', historique_fichiers, name='historique-fichiers'),
]
