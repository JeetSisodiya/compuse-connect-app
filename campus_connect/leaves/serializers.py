from rest_framework import serializers
from .models import Leave

class LeaveSerializer(serializers.ModelSerializer):

    class Meta:
        model = Leave
        fields = [
            "id",
            "from_date",
            "to_date",
            "reason",
            "status"
        ]

        read_only_fields = ["status"]

#admin leave manage
class AdminLeaveSerializer(serializers.ModelSerializer):

    user_name = serializers.SerializerMethodField()

    class Meta:
        model = Leave
        fields = [
            "id",
            "user_name",
            "from_date",
            "to_date",
            "reason",
            "status"
        ]

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}"