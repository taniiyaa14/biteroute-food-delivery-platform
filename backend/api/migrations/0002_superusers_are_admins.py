from django.db import migrations


def promote_superusers_to_admin(apps, schema_editor):
    User = apps.get_model("api", "User")
    User.objects.filter(is_superuser=True).exclude(role="admin").update(role="admin")


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(promote_superusers_to_admin, migrations.RunPython.noop),
    ]
