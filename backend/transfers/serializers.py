from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .models import Fichier, LienTransfert


class FichierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Fichier
        fields = [
            'id',
            'nom_original',
            'nom_chiffre',
            'taille',
            'format',
            'date_upload',
            'fichier_physique',
            'proprietaire',
        ]
        read_only_fields = ['nom_chiffre', 'proprietaire']
        extra_kwargs = {'fichier_physique': {'write_only': True, 'required': True}}


class LienTransfertSerializer(serializers.ModelSerializer):
    class Meta:
        model = LienTransfert
        exclude = ['mot_de_passe']


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'password', 'email')
        extra_kwargs = {'password': {'write_only': True}}

    def validate(self, attrs):
        candidate = User(username=attrs.get('username'), email=attrs.get('email'))
        try:
            validate_password(attrs.get('password'), user=candidate)
        except DjangoValidationError as error:
            raise serializers.ValidationError({'password': list(error.messages)})
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class FichierHistoriqueSerializer(serializers.ModelSerializer):
    lien = LienTransfertSerializer(read_only=True)

    class Meta:
        model = Fichier
        fields = ['id', 'nom_original', 'taille', 'date_upload', 'lien']
