"""
URL configuration for dashboard project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.urls import path
from .views import SignUpAPIView, LoginAPIView, LogoutAPIView, PendingUsersView, UpdateUserStatusAPIView, UserAuthenticationAPIView, ApprovedUsersView

urlpatterns = [
    path('signup/', SignUpAPIView.as_view(), name='signup'),
    path('login/', LoginAPIView.as_view(), name='login'),
    path('logout/', LogoutAPIView.as_view(), name='logout'),
    path('pending-users/', PendingUsersView.as_view(), name='pending-users'),
    path('approved-users/', ApprovedUsersView.as_view(), name='approved-users'),
    path('update-user-status/', UpdateUserStatusAPIView.as_view(), name='update-user-status'),
    path('check-user-authentication/', UserAuthenticationAPIView.as_view())
]

