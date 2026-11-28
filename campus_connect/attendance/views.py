from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.db import transaction

from users.permissions import IsFaculty,IsStudent,IsAdmin
from .serializers import AttendanceSerializer,StudentAttendanceSerializer,AdminAttendanceSerializer
from academics.models import Student
from attendance.models import Attendance

# Bulk attendance marking view
class MarkAttendanceView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def post(self, request):
        data = request.data
        # Expecting a list of records: [{"student": 1, "status": true}, ...]
        # Plus common fields: subject, semester, date, lecture_session
        
        common = data.get('common', {})
        records = data.get('records', [])
        
        subject_id = common.get('subject')
        semester_id = common.get('semester')
        date = common.get('date')
        lecture_session = common.get('lecture_session', 1)

        if not all([subject_id, semester_id, date]):
            return Response({"error": "Missing common fields"}, status=400)

        with transaction.atomic():
            for rec in records:
                student_id = rec.get('student')
                status_val = rec.get('status')
                
                if student_id is not None and status_val is not None:
                    Attendance.objects.update_or_create(
                        student_id=student_id,
                        subject_id=subject_id,
                        date=date,
                        lecture_session=lecture_session,
                        defaults={
                            'status': status_val, 
                            'semester_id': semester_id,
                        }
                    )
        
        return Response({"message": "Attendance marked successfully"}, status=status.HTTP_201_CREATED)
    

class FacultyAttendanceByDateView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request):
        subject_id = request.query_params.get("subject_id")
        date_str = request.query_params.get("date")
        lecture_session = request.query_params.get("lecture_session", 1)

        if not subject_id or not date_str:
            return Response({"error": "Missing parameters"}, status=400)

        records = Attendance.objects.filter(
            subject_id=subject_id,
            date=date_str,
            lecture_session=lecture_session
        ).values("student_id", "status")

        data = {str(r["student_id"]): r["status"] for r in records}
        return Response(data)


class FacultyCompletedSessionsView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request):
        subject_id = request.query_params.get("subject_id")
        date_str = request.query_params.get("date")

        if not subject_id or not date_str:
            return Response({"error": "Missing parameters"}, status=400)

        completed = Attendance.objects.filter(
            subject_id=subject_id,
            date=date_str
        ).values_list("lecture_session", flat=True).distinct()

        return Response(list(completed))


#attendance viewing view
class StudentAttendanceView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):

        try:
            student = Student.objects.get(user=request.user)
        except Student.DoesNotExist:
            return Response(
                {"error": "Student profile not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        attendance = Attendance.objects.filter(student=student)

        serializer = StudentAttendanceSerializer(attendance, many=True)
        return Response(serializer.data)


class AdminAttendanceListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        queryset = Attendance.objects.select_related(
            "student__user", "subject", "semester__course"
        ).all().order_by("-date", "-lecture_session")

        # Filtering
        date = request.query_params.get("date")
        if date:
            queryset = queryset.filter(date=date)

        subject_id = request.query_params.get("subject_id")
        if subject_id:
            queryset = queryset.filter(subject_id=subject_id)

        semester_id = request.query_params.get("semester_id")
        if semester_id:
            queryset = queryset.filter(semester_id=semester_id)

        roll_no = request.query_params.get("roll_no")
        if roll_no:
            queryset = queryset.filter(student__roll_no__icontains=roll_no)

        serializer = AdminAttendanceSerializer(queryset, many=True)
        return Response(serializer.data)


class AdminAttendanceDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        try:
            return Attendance.objects.get(pk=pk)
        except Attendance.DoesNotExist:
            return None

    def patch(self, request, pk):
        attendance = self.get_object(pk)
        if not attendance:
            return Response({"error": "Not found"}, status=404)
        
        serializer = AdminAttendanceSerializer(attendance, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        attendance = self.get_object(pk)
        if not attendance:
            return Response({"error": "Not found"}, status=404)
        attendance.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
