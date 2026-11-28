from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from users.permissions import IsFaculty,IsStudent,IsAdmin
from .serializers import LeaveSerializer,AdminLeaveSerializer
from leaves.models import Leave


class FacultyLeaveRequestView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request):
        leaves = Leave.objects.filter(user=request.user).order_by("-id")
        serializer = LeaveSerializer(leaves, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = LeaveSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(
                {"message": "Leave request submitted"},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

#student leave request
class StudentLeaveRequestView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):
        leaves = Leave.objects.filter(user=request.user).order_by("-id")
        serializer = LeaveSerializer(leaves, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = LeaveSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(
                {"message": "Leave request submitted successfully"},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

#admin see leaves
class AdminLeaveListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):

        leaves = Leave.objects.all().order_by("-id")

        serializer = AdminLeaveSerializer(leaves, many=True)

        return Response(serializer.data)
    

#admin manage leave
class UpdateLeaveStatusView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def patch(self, request, pk):

        try:
            leave = Leave.objects.get(id=pk)
        except Leave.DoesNotExist:
            return Response({"error": "Leave not found"}, status=404)

        status_value = request.data.get("status")

        if status_value not in ["Approved", "Rejected"]:
            return Response({"error": "Invalid status"}, status=400)

        leave.status = status_value
        leave.save()

        return Response({"message": "Leave status updated"})