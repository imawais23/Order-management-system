from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.shortcuts import redirect
from rest_framework_simplejwt.exceptions import TokenError
from typing import Any, Dict
from .serializers import SignUpSerializer, LoginSerializer, UserSerializer
from .models import CustomUser
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import render

class SignUpAPIView(APIView):
    
    permission_classes = [AllowAny]
    
    def get(self, request: Any):
        return render(request, 'signup.html')
        
    def post(self, request: Any, *args: tuple, **kwargs: dict) -> Response:
        serializer = SignUpSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(
                {"message": "Account Created Successfully. Wait for approval from Admin", "user_id": user.id},
                status=status.HTTP_201_CREATED,
            )
        error_messages = []
        for field, messages in serializer.errors.items():
            for message in messages:
                error_messages.append(f"{message}")
        error_detail = " ".join(error_messages)

        return Response(
            {"message": "Validation failed", "details": error_detail},
            status=status.HTTP_400_BAD_REQUEST,
        )

class LoginAPIView(APIView):
    
    permission_classes = [AllowAny]
    
    def get(self, request: Any):
        return render(request, 'login.html')

    def post(self, request: Any) -> Response:
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            username = serializer.validated_data['username']
            password = serializer.validated_data['password']
            user = authenticate(username=username, password=password)

            if user:
                if user.approved_status:
                    refresh = RefreshToken.for_user(user)
                    access_token = str(refresh.access_token)
                    return Response(
                        {
                            'access': access_token,
                            'refresh': str(refresh),
                            'is_staff': user.is_staff
                        },
                        status=status.HTTP_200_OK,
                    )
                else:
                    return Response(
                        {'message': 'User not approved by admin. Please wait for approval.'},
                        status=status.HTTP_403_FORBIDDEN,
                    )
            else:
                return Response(
                    {'message': 'Invalid credentials'},
                    status=status.HTTP_401_UNAUTHORIZED,
                )

        error_messages = []
        for field, messages in serializer.errors.items():
            for message in messages:
                error_messages.append(f"{message}")
        error_detail = " ".join(error_messages)

        return Response(
            {"message": "Validation failed", "details": error_detail},
            status=status.HTTP_400_BAD_REQUEST,
        )

class LogoutAPIView(APIView):
    
    permission_classes = [IsAuthenticated]

    def post(self, request: Any) -> Response:
        try:
            refresh_token = request.data.get('refresh_token', '')
            if not refresh_token:
                return Response(
                    {'detail': 'User logged out successfully.'},
                    status=status.HTTP_200_OK,
                )
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                    {'detail': 'User logged out successfully.'},
                    status=status.HTTP_200_OK,
                )
        except:
            return Response(
                {'detail': 'User logged out successfully.'},
                status=status.HTTP_200_OK,
            )

class PendingUsersView(APIView):
    
    permission_classes = [IsAuthenticated]

    def get(self, request: Any) -> Response:
        users = CustomUser.objects.filter(approved_status=False)
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class ApprovedUsersView(APIView):
    
    permission_classes = [IsAuthenticated]

    def get(self, request: Any) -> Response:
        users = CustomUser.objects.filter(approved_status=True, is_staff=False)
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class UpdateUserStatusAPIView(APIView):
    
    permission_classes = [IsAuthenticated]

    def post(self, request: Any, *args: tuple, **kwargs: Dict) -> Response:
        user_id = request.data.get('id')
        accept = request.data.get('accept')
        if user_id is None:
            return Response({'detail': 'User ID is required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        if not accept:
            user.delete()
            return Response({'message': 'User removed successfully.'}, status=status.HTTP_200_OK)
        elif accept:
            user.approved_status = True
            user.save()
            return Response({'message': 'User approved successfully.'}, status=status.HTTP_200_OK)
            

class UserAuthenticationAPIView(APIView):
    
    permission_classes = [AllowAny]

    def get(self, request: Any) -> Response:
        if request.user.is_authenticated:
            return Response({'message': 'User is Authentic.'}, status=status.HTTP_200_OK)
        