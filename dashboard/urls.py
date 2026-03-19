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
from django.contrib import admin
from django.urls import path, include
from django.conf.urls import handler404
from .view_404 import custom_page_not_found
from .views import AdminPageView, UserPageView, MainPageView
from django.conf import settings
from django.conf.urls.static import static

handler404 = custom_page_not_found

urlpatterns = [
    path('', MainPageView.as_view(), name='main_page'),
    path('admin/dashboard', AdminPageView.as_view(), name='admin_page'),
    path('user/dashboard', UserPageView.as_view(), name='user_page'),
    path('admin/', admin.site.urls),
    path('users/', include('users.urls')),
    path('orders/', include('orders.urls'))
]
urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
