from rest_framework import serializers
from .models import Order

class OrderSerializer(serializers.ModelSerializer):
    starting_date = serializers.DateField(input_formats=["%m/%d/%Y"], required=False)
    stage_deadline = serializers.DateField(input_formats=["%m/%d/%Y"], required=False)
    starting_date_display = serializers.DateField(format="%m/%d/%Y", read_only=True)
    stage_deadline_display = serializers.DateField(format="%m/%d/%Y", read_only=True)
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'name', 'description', 'order_amount', 'starting_date', 'starting_date_display',
            'stage_deadline', 'stage_deadline_display', 'current_stage', 'user', 'is_flashing', 'user_name',
        ]
    
    def get_user_name(self, obj):
        return obj.user.username if obj.user else None
    
    def to_representation(self, instance):
        representation = super().to_representation(instance)
        if instance.starting_date:
            representation['starting_date_display'] = instance.starting_date.strftime("%m/%d/%Y")
        if instance.stage_deadline:
            representation['stage_deadline_display'] = instance.stage_deadline.strftime("%m/%d/%Y")

        return representation
