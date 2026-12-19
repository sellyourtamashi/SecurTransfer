
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("transfers", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="fichier",
            name="cles_chiffrees",
            field=models.TextField(blank=True, default=""),
        ),
        migrations.AddField(
            model_name="fichier",
            name="hmac_chiffre",
            field=models.CharField(blank=True, default="", max_length=64),
        ),
        migrations.AddField(
            model_name="fichier",
            name="hmac_clair",
            field=models.CharField(blank=True, default="", max_length=64),
        ),
        migrations.AddField(
            model_name="fichier",
            name="iv",
            field=models.CharField(blank=True, default="", max_length=32),
        ),
    ]
