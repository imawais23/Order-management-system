from django.contrib.auth.models import AbstractUser
from django.db import models

class CustomUser(AbstractUser):
    approved_status = models.BooleanField(default=False, verbose_name="Approved Status")
   
    def __str__(self):
        return self.username
