from django.shortcuts import render, redirect
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.authentication import TokenAuthentication
from rest_framework.response import Response
from users.models import CustomUser
from typing import Any

class AdminPageView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):
        return render(request, 'admin.html')

class UserPageView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):
        return render(request, 'user.html')

class MainPageView(APIView):
    
    permission_classes = [AllowAny]
    
    def get(self, request):
        return redirect('login')
    