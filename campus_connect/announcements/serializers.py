from rest_framework import serializers
from .models import Announcement

class AnnouncementSerializer(serializers.ModelSerializer):

    class Meta:
        model = Announcement
        fields = [
            "id",
            "title",
            "message",
            "target_role",
            "is_active",
            "created_at"
        ]

        read_only_fields = ["created_at"]



#student view annnoncement serializer
class StudentAnnouncementSerializer(serializers.ModelSerializer):

    posted_by = serializers.SerializerMethodField()

    class Meta:
        model = Announcement
        fields = [
            "id",
            "title",
            "message",
            "posted_by",
            "created_at"
        ]

    def get_posted_by(self, obj):
        user = obj.user
        return f"{user.first_name} {user.last_name}"