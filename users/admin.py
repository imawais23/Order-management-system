from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser

class CustomUserAdmin(UserAdmin):
    # Default fields + custom field
    fieldsets = UserAdmin.fieldsets + (
        ('Custom Fields', {'fields': ('approved_status',)}),
    )
    # Fields to display in admin user list
    list_display = ('username', 'email', 'approved_status', 'is_staff', 'is_active')
    # Filters for admin list
    list_filter = ('approved_status', 'is_staff', 'is_active')

# Register CustomUser model with the admin
admin.site.register(CustomUser, CustomUserAdmin)
