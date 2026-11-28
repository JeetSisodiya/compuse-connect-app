from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .permissions import IsAdmin, IsFaculty, IsStudent
from rest_framework import status
from .serializers import CreateStudentSerializer, CreateFacultySerializer
from academics.models import Student, Faculty

# Create your views here.
class AdminOnlyView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        return Response({
            "message": "Hello Admin",
            "user": request.user.username
        })


class FacultyOnlyView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request):
        return Response({
            "message": "Hello Faculty",
            "user": request.user.username
        })


class StudentOnlyView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):
        return Response({
            "message": "Hello Student",
            "user": request.user.username
        })
    
class CreateStudentView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        serializer = CreateStudentSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            student = Student.objects.get(user=user)
            return Response(
                {
                    "message": "Student created successfully",
                    "data": {
                        "full_name": user.get_full_name(),
                        "enrollment": student.roll_no,
                        "course": student.course.course_name if student.course else "N/A",
                        "username": user.username,
                        "password": request.data.get("password"), # Only for success page display
                    }
                },
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CreateFacultyView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        serializer = CreateFacultySerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            faculty = Faculty.objects.get(user=user)
            return Response(
                {
                    "message": "Faculty created successfully",
                    "data": {
                        "full_name": f"Prof. {user.get_full_name()}",
                        "employee_id": f"FAC{str(faculty.id).zfill(6)}",
                        "department": faculty.department.name if faculty.department else "N/A",
                        "username": user.username,
                        "password": request.data.get("password"), # Only for success page display
                    }
                },
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminStatsView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        return Response(
            {
                "students": Student.objects.count(),
                "faculty": Faculty.objects.count(),
            }
        )

class ProfileInfoView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        data = {
            "id": user.id,
            "username": user.username,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "role": user.role,
        }

        if user.role == "STUDENT":
            try:
                student = Student.objects.select_related("course").get(user=user)
                data["roll_no"] = student.roll_no
                data["gender"] = student.gender
                if student.course:
                    data["course_name"] = student.course.course_name
                    data["course_duration"] = student.course.duration_years
                data["semester_number"] = student.current_semester.semester_number if student.current_semester else ""
                data["contact_number"] = student.contact_number or ""
                data["date_of_birth"] = str(student.date_of_birth) if student.date_of_birth else ""
                data["blood_group"] = student.blood_group or ""
                data["address"] = student.address or ""
            except Student.DoesNotExist:
                pass

        elif user.role == "FACULTY":
            try:
                faculty = Faculty.objects.select_related("department").get(user=user)
                data["department_name"] = faculty.department.name if faculty.department else ""
                data["designation"] = faculty.designation or ""
                data["contact_number"] = faculty.contact_number or ""
                data["address"] = faculty.address or ""
                data["joining_date"] = str(faculty.joining_date) if faculty.joining_date else ""
            except Faculty.DoesNotExist:
                pass

        return Response(data)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        old_password = request.data.get("old_password")
        new_password = request.data.get("new_password")

        if not old_password or not new_password:
            return Response({"error": "Both old and new passwords are required"}, status=status.HTTP_400_BAD_REQUEST)

        if not user.check_password(old_password):
            return Response({"error": "Incorrect old password"}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save(update_fields=["password"])
        
        return Response({"message": "Password updated successfully"}, status=status.HTTP_200_OK)