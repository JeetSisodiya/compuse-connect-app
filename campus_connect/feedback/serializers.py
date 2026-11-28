from rest_framework import serializers
from .models import Feedback


class FeedbackSerializer(serializers.ModelSerializer):

    class Meta:
        model = Feedback
        fields = [
            "id",
            "message",
            "created_at"
        ]

        read_only_fields = ["created_at"]


#admin view all feedback
class AdminFeedbackSerializer(serializers.ModelSerializer):

    user_name = serializers.SerializerMethodField()

    class Meta:
        model = Feedback
        fields = [
            "id",
            "user_name",
            "message",
            "created_at"
        ]

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}"