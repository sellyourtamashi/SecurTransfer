import django.db.models.deletion
import uuid
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='Fichier',
            fields=[
                ('id', models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ('nom_original', models.CharField(max_length=255)),
                ('nom_chiffre', models.CharField(max_length=255)),
                ('taille', models.BigIntegerField()),
                ('format', models.CharField(max_length=50)),
                ('date_upload', models.DateTimeField(auto_now_add=True)),
                ('fichier_physique', models.FileField(blank=True, null=True, upload_to='fichiers_securises/')),
                ('proprietaire', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='fichiers', to=settings.AUTH_USER_MODEL)),
            ],
        ),
        migrations.CreateModel(
            name='LienTransfert',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('token_unique', models.CharField(max_length=100, unique=True)),
                ('date_expiration', models.DateTimeField()),
                ('mot_de_passe', models.CharField(blank=True, max_length=128, null=True)),
                ('nb_telechargements_max', models.IntegerField(default=1)),
                ('nb_telechargements_actuel', models.IntegerField(default=0)),
                ('est_vu', models.BooleanField(default=False)),
                ('fichier', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='lien', to='transfers.fichier')),
            ],
        ),
    ]
