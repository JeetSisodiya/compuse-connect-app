from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from users.permissions import IsFaculty,IsStudent,IsAdmin
from .serializers import ResultSerializer,StudentResultSerializer,AdminResultSerializer
from academics.models import Student
from results.models import Result


def compute_grade(marks: int) -> str:
    """Return letter grade based on marks."""
    if marks >= 90:
        return 'A'
    elif marks >= 80:
        return 'B'
    elif marks >= 70:
        return 'C'
    elif marks >= 60:
        return 'D'
    elif marks >= 50:
        return 'E'
    elif marks >= 40:
        return 'E-'
    else:
        return 'F'


class UploadResultView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def post(self, request):
        # Auto-compute grade from marks; ignore any client-supplied grade
        data = request.data.copy()
        try:
            marks = int(data.get('marks', 0))
            max_marks = int(data.get('max_marks', 100))
            if max_marks <= 0: max_marks = 100
            
            # Compute percentage for grade
            percentage = (marks / max_marks) * 100
            data['grade'] = compute_grade(int(percentage))
        except (ValueError, TypeError):
            return Response({'marks': ['A valid integer is required.']}, status=status.HTTP_400_BAD_REQUEST)

        serializer = ResultSerializer(data=data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Result uploaded successfully", "grade": data['grade']},
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    


class StudentResultView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):
        semester_id = request.query_params.get("semester")

        if not semester_id:
            return Response({"error": "Semester is required"}, status=400)

        try:
            student = Student.objects.get(user=request.user)
        except Student.DoesNotExist:
            return Response({"error": "Student profile not found"}, status=404)

        results = Result.objects.filter(student=student, semester_id=semester_id)

        serializer = StudentResultSerializer(results.select_related('subject', 'subject__faculty__user'), many=True)
        return Response(serializer.data)

class StudentResultSummaryView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):
        try:
            student = Student.objects.select_related('course', 'current_semester', 'user').get(user=request.user)
        except Student.DoesNotExist:
            return Response({"error": "Student profile not found"}, status=404)

        # Get all results for this student
        all_results = Result.objects.filter(student=student).select_related('semester')
        
        # Calculate SPI per semester
        sem_data = {}
        for r in all_results:
            sid = r.semester.id
            if sid not in sem_data:
                sem_data[sid] = {
                    "id": sid,
                    "semester_number": r.semester.semester_number,
                    "marks_sum": 0,
                    "subject_count": 0,
                }
            # Normalize marks to 100 for SPI calculation
            normalized_marks = (r.marks / r.max_marks) * 100 if r.max_marks > 0 else 0
            sem_data[sid]["marks_sum"] += normalized_marks
            sem_data[sid]["subject_count"] += 1

        semesters = []
        total_spi = 0
        completed_count = 0
        best_spi = 0
        best_sem = 0

        # We want to show all semesters of the course
        all_sems = student.course.semester_set.all().order_by('semester_number')
        
        for s in all_sems:
            data = sem_data.get(s.id)
            spi = 0
            if data and data["subject_count"] > 0:
                spi = round(data["marks_sum"] / (data["subject_count"] * 10), 1)
                total_spi += spi
                completed_count += 1
                if spi > best_spi:
                    best_spi = spi
                    best_sem = s.semester_number

            status = "upcoming"
            if s == student.current_semester:
                status = "current"
            elif data:
                status = "completed"

            semesters.append({
                "id": s.id,
                "semester_number": s.semester_number,
                "spi": spi if data else None,
                "subject_count": data["subject_count"] if data else 0,
                "term_name": "Active Session" if data else None,
                "status": status,
                "is_best": (spi == best_spi and spi > 0)
            })

        cgpa = round(total_spi / completed_count, 2) if completed_count > 0 else 0

        return Response({
            "student_name": f"{student.user.first_name} {student.user.last_name}",
            "course_name": student.course.course_name,
            "cgpa": cgpa,
            "completed_count": completed_count,
            "best_sem": best_sem,
            "best_spi": best_spi,
            "semesters": semesters
        })

class AdminResultListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        results = Result.objects.select_related('student__user', 'subject__course', 'semester').all().order_by('-id')
        
        # Filtering
        roll_no = request.query_params.get('roll_no')
        subject_id = request.query_params.get('subject_id')
        semester_number = request.query_params.get('semester_number')
        
        if roll_no:
            results = results.filter(student__roll_no__icontains=roll_no)
        if subject_id:
            results = results.filter(subject_id=subject_id)
        if semester_number:
            results = results.filter(semester__semester_number=semester_number)
            
        serializer = AdminResultSerializer(results, many=True)
        return Response(serializer.data)

class AdminResultDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        try:
            return Result.objects.get(pk=pk)
        except Result.DoesNotExist:
            return None

    def patch(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        
        data = request.data.copy()
        if 'marks' in data or 'max_marks' in data:
            try:
                marks = int(data.get('marks', obj.marks))
                max_marks = int(data.get('max_marks', obj.max_marks))
                percentage = (marks / max_marks) * 100
                data['grade'] = compute_grade(int(percentage))
            except (ValueError, TypeError, ZeroDivisionError):
                pass

        serializer = AdminResultSerializer(obj, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)