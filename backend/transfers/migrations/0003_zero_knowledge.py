
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("transfers", "0002_chiffrement"),
    ]

    operations = [
        migrations.RemoveField(
            model_name="fichier",
            name="cles_chiffrees",
        ),
        migrations.AddField(
            model_name="fichier",
            name="sel",
            field=models.CharField(blank=True, default="", max_length=32),
        ),
    ]
