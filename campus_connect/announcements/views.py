from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from users.permissions import IsFaculty,IsStudent,IsAdmin
from .serializers import AnnouncementSerializer,StudentAnnouncementSerializer
from rest_framework.pagination import PageNumberPagination


class FacultyAnnouncementView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def post(self, request):

        serializer = AnnouncementSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(user=request.user)

            return Response(
                {"message": "Announcement created successfully"},
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

from .models import Announcement


class StudentAnnouncementView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):
        announcements = Announcement.objects.filter(
            target_role__in=["STUDENT", "ALL"],
            is_active=True
        ).order_by("-created_at")

        paginator = PageNumberPagination()
        paginated = paginator.paginate_queryset(announcements, request)

        serializer = StudentAnnouncementSerializer(paginated, many=True)

        return paginator.get_paginated_response(serializer.data)
    

#admin view announcements
class AdminAnnouncementListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        announcements = Announcement.objects.all().order_by("-created_at")
        serializer = AnnouncementSerializer(announcements, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = AnnouncementSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class FacultyAnnouncementListView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request):
        announcements = Announcement.objects.filter(
            target_role__in=["FACULTY", "ALL"],
            is_active=True
        ).order_by("-created_at")
        serializer = StudentAnnouncementSerializer(announcements, many=True)
        return Response(serializer.data)


class AnnouncementDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        try:
            return Announcement.objects.get(pk=pk)
        except Announcement.DoesNotExist:
            return None

    def get(self, request, pk):
        announcement = self.get_object(pk)
        if not announcement:
            return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = AnnouncementSerializer(announcement)
        return Response(serializer.data)

    def patch(self, request, pk):
        announcement = self.get_object(pk)
        if not announcement:
            return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = AnnouncementSerializer(announcement, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        announcement = self.get_object(pk)
        if not announcement:
            return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        announcement.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)