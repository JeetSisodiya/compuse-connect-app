from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from users.permissions import IsStudent,IsAdmin
from .serializers import FeedbackSerializer,AdminFeedbackSerializer
from feedback.models import Feedback


class StudentFeedbackView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def post(self, request):

        serializer = FeedbackSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(user=request.user)

            return Response(
                {"message": "Feedback submitted successfully"},
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    


#admin view feedbacks
class AdminFeedbackListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):

        feedbacks = Feedback.objects.all().order_by("-created_at")

        serializer = AdminFeedbackSerializer(feedbacks, many=True)

        return Response(serializer.data)