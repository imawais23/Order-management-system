from django.db import models
from users.models import CustomUser
from django.utils import timezone
from datetime import datetime, timedelta

class Order(models.Model):
    STAGE_CHOICES = [
        ('stage_1', "Stage 1: ECE  Design"),
        ('stage_2', "Stage 2: Customer Approval"),
        ('stage_3', "Stage 3: HOA Approval"),
        ('stage_4', "Stage 4: Ready to Measure"),
        ('stage_5', "Stage 5: Material Ordered"),
        ('stage_6', "Stage 6: Confirmation Received"),
        ('stage_7', "Stage 7: Expected Arrival"),
        ('stage_8', "Stage 8: Arrived"),
    ]

    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    order_amount = models.FloatField(help_text="Total amount for the order.", null=True)
    starting_date = models.DateField(null=True, blank=True, help_text="Start date in mm/dd/yyyy format.")
    current_stage = models.CharField(max_length=20, choices=STAGE_CHOICES, default='stage_1')
    stage_deadline = models.DateField(null=True, blank=True, help_text="Deadline in mm/dd/yyyy format.")
    user = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='orders_updated_by_user')
    is_flashing = models.BooleanField(default=False, help_text="Indicates if the task is overdue")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def check_overdue(self):
        if self.stage_deadline and self.stage_deadline <= (timezone.now().date() - timedelta(days=1)):
            self.is_flashing = True
        else:
            self.is_flashing = False
        self.save()

    def update_flash_status(self):
        if self.stage_deadline and self.stage_deadline >= (timezone.now().date() - timedelta(days=1)):
            self.is_flashing = True
        else:
            self.is_flashing = False
        self.save()
    
    def __str__(self):
        return f"{self.name} {self.user.username}"
    
