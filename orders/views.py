from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .serializers import OrderSerializer
from users.models import CustomUser
from .models import Order
from django.shortcuts import get_object_or_404

class OrderAPIView(APIView):

    permission_classes = [IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        orders = Order.objects.all()
        for order in orders:
            order.check_overdue()
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, *args, **kwargs):
        user_name = request.data.get('user_name')
        if not user_name:
            return Response({"error": "User name is required."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            user = CustomUser.objects.get(username=user_name)
        except CustomUser.DoesNotExist:
            return Response({"error": f"User with name '{user_name}' does not exist."}, status=status.HTTP_404_NOT_FOUND)
        data = request.data.copy()
        data['user'] = user.id
        serializer = OrderSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        error_messages = []
        for field, messages in serializer.errors.items():
            for message in messages:
                error_messages.append(f"{field} {message}")
        error_detail = " ".join(error_messages)

        return Response(
            {"message": "Validation failed", "details": error_detail},
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    def patch(self, request, *args, **kwargs):
        order_id = request.data.get('order_id')
        if not order_id:
            return Response({"error": "Order ID is required."}, status=status.HTTP_400_BAD_REQUEST)
        order = get_object_or_404(Order, pk=order_id)
        serializer = OrderSerializer(order, data=request.data, partial=True)
        if serializer.is_valid():
            updated_order = serializer.save()
            updated_order.update_flash_status()
            return Response(serializer.data, status=status.HTTP_200_OK)
        error_messages = []
        for field, messages in serializer.errors.items():
            for message in messages:
                error_messages.append(f"{field} {message}")
        error_detail = " ".join(error_messages)

        return Response(
            {"message": "Validation failed", "details": error_detail},
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    def delete(self, request, *args, **kwargs):
        order_id = request.data.get('id')
        if not order_id:
            return Response({"error": "Order ID is required in the request body."}, status=status.HTTP_400_BAD_REQUEST)
        order = get_object_or_404(Order, id=order_id)
        order.delete()
        return Response({"message": "Order deleted successfully."}, status=status.HTTP_200_OK)


class UserOrderAPIView(APIView):
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        orders = Order.objects.filter(user=request.user)
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
