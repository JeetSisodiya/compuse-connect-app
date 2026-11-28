from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from academics.models import Course, Faculty, Semester, Student, Subject
from users.permissions import IsAdmin, IsFaculty
from academics.serializers import CourseSerializer, SemesterSerializer, SubjectSerializer, FacultyListSerializer, DepartmentSerializer
from academics.models import Department

class CourseListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        rows = Course.objects.all().order_by("course_name")
        return Response([{"id": c.id, "course_name": c.course_name, "duration_years": c.duration_years} for c in rows])

    def post(self, request):
        serializer = CourseSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class SemesterListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.role == "STUDENT":
            try:
                student = Student.objects.select_related("course").get(user=user)
                rows = Semester.objects.filter(course=student.course).order_by("semester_number")
            except Student.DoesNotExist:
                rows = Semester.objects.none()
        else:
            rows = Semester.objects.select_related("course").all().order_by("course_id", "semester_number")
        return Response([{
            "id": s.id, "semester_number": s.semester_number, "course_id": s.course_id,
            "course_name": s.course.course_name
        } for s in rows])


class SubjectListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        subjects = Subject.objects.select_related("course", "faculty", "semester").all().order_by("subject_name")
        return Response([{
            "id": s.id, "subject_name": s.subject_name, "course_id": s.course_id, "faculty_id": s.faculty_id, "semester_id": s.semester_id,
            "course_name": s.course.course_name,
            "semester_number": s.semester.semester_number
        } for s in subjects])

    def post(self, request):
        serializer = SubjectSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class FacultySubjectsView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request):
        faculty = Faculty.objects.get(user=request.user)
        subjects = Subject.objects.filter(faculty=faculty).select_related("semester", "course").order_by("subject_name")
        return Response([{
            "id": s.id, "subject_name": s.subject_name, "semester_id": s.semester_id,
            "semester_number": s.semester.semester_number, "course_id": s.course_id
        } for s in subjects])

class FacultyRosterView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request):
        subject_id = request.query_params.get("subject_id")
        if not subject_id:
            return Response({"error": "subject_id is required"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            subject = Subject.objects.select_related("course").get(id=subject_id, faculty__user=request.user)
        except Subject.DoesNotExist:
            return Response({"error": "Subject not found"}, status=404)

        students = Student.objects.filter(course=subject.course).select_related("user")
        return Response([{
            "id": s.id, "name": f"{s.user.first_name} {s.user.last_name}".strip() or s.user.username, "roll_no": s.roll_no
        } for s in students])

class AllFacultyListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        faculties = Faculty.objects.select_related("user", "department").all()
        return Response([{
            "id": f.id,
            "name": f"{f.user.first_name} {f.user.last_name}".strip() or f.user.username,
            "username": f.user.username,
            "email": f.user.email,
            "department_id": f.department_id,
            "department_name": f.department.name if f.department else None,
            "designation": f.designation,
            "contact_number": f.contact_number,
            "address": f.address,
            "joining_date": f.joining_date,
        } for f in faculties])

class DepartmentListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        departments = Department.objects.all().order_by("name")
        return Response([{"id": d.id, "name": d.name} for d in departments])

    def post(self, request):
        serializer = DepartmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# ── Detail views (GET / PATCH / DELETE) ──────────────────────────────────────

class CourseDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        try:
            return Course.objects.get(pk=pk)
        except Course.DoesNotExist:
            return None

    def get(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        return Response({"id": obj.id, "course_name": obj.course_name, "duration_years": obj.duration_years})

    def patch(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        s = CourseSerializer(obj, data=request.data, partial=True)
        if s.is_valid():
            s.save()
            return Response(s.data)
        return Response(s.errors, status=400)

    def delete(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)




class DepartmentDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        try:
            return Department.objects.get(pk=pk)
        except Department.DoesNotExist:
            return None

    def get(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        return Response({"id": obj.id, "name": obj.name})

    def patch(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        s = DepartmentSerializer(obj, data=request.data, partial=True)
        if s.is_valid():
            s.save()
            return Response(s.data)
        return Response(s.errors, status=400)

    def delete(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class SubjectDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        try:
            return Subject.objects.get(pk=pk)
        except Subject.DoesNotExist:
            return None

    def get(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        return Response({"id": obj.id, "subject_name": obj.subject_name,
                         "course": obj.course_id, "faculty": obj.faculty_id, "semester": obj.semester_id})

    def patch(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        s = SubjectSerializer(obj, data=request.data, partial=True)
        if s.is_valid():
            s.save()
            return Response(s.data)
        return Response(s.errors, status=400)

    def delete(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminStudentListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        students = Student.objects.select_related("user", "course", "current_semester").all().order_by("roll_no")
        return Response([{
            "id": s.id,
            "name": f"{s.user.first_name} {s.user.last_name}".strip() or s.user.username,
            "username": s.user.username,
            "email": s.user.email,
            "roll_no": s.roll_no,
            "gender": s.gender,
            "course_id": s.course_id,
            "course_name": s.course.course_name,
            "current_semester": s.current_semester.semester_number if s.current_semester else None,
            "current_semester_id": s.current_semester_id,
            "contact_number": s.contact_number,
            "date_of_birth": s.date_of_birth,
            "blood_group": s.blood_group,
            "address": s.address,
        } for s in students])


class AdminStudentDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        try:
            return Student.objects.select_related("user", "course").get(pk=pk)
        except Student.DoesNotExist:
            return None

    def get(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        return Response({
            "id": obj.id,
            "name": f"{obj.user.first_name} {obj.user.last_name}".strip(),
            "username": obj.user.username,
            "email": obj.user.email,
            "roll_no": obj.roll_no,
            "gender": obj.gender,
            "course_id": obj.course_id,
            "course_name": obj.course.course_name,
            "current_semester": obj.current_semester.semester_number if obj.current_semester else None,
            "current_semester_id": obj.current_semester_id,
            "contact_number": obj.contact_number,
            "date_of_birth": obj.date_of_birth,
            "blood_group": obj.blood_group,
            "address": obj.address,
        })

    def patch(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        # Allow updating roll_no, course_id, current_semester_id on Student and name on User
        if "roll_no" in request.data:
            obj.roll_no = request.data["roll_no"]
        if "gender" in request.data:
            obj.gender = request.data["gender"]
        if "course_id" in request.data:
            obj.course_id = request.data["course_id"]
        if "current_semester_id" in request.data:
            obj.current_semester_id = request.data["current_semester_id"] or None
        if "contact_number" in request.data:
            obj.contact_number = request.data["contact_number"]
        if "date_of_birth" in request.data:
            obj.date_of_birth = request.data["date_of_birth"] or None
        if "blood_group" in request.data:
            obj.blood_group = request.data["blood_group"]
        if "address" in request.data:
            obj.address = request.data["address"]
        obj.save()
        if "first_name" in request.data or "last_name" in request.data or "email" in request.data or "username" in request.data:
            u = obj.user
            if "username" in request.data:
                u.username = request.data["username"]
            if "first_name" in request.data:
                u.first_name = request.data["first_name"]
            if "last_name" in request.data:
                u.last_name = request.data["last_name"]
            if "email" in request.data:
                u.email = request.data["email"]
            u.save()
        return Response({"status": "updated"})

    def delete(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        obj.user.delete()  # cascades to Student
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminFacultyDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_object(self, pk):
        try:
            return Faculty.objects.select_related("user", "department").get(pk=pk)
        except Faculty.DoesNotExist:
            return None

    def get(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        return Response({
            "id": obj.id,
            "name": f"{obj.user.first_name} {obj.user.last_name}".strip(),
            "username": obj.user.username,
            "email": obj.user.email,
            "department_id": obj.department_id,
            "department_name": obj.department.name if obj.department else None,
            "designation": obj.designation,
            "contact_number": obj.contact_number,
            "address": obj.address,
            "joining_date": obj.joining_date,
        })

    def patch(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        if "department_id" in request.data:
            obj.department_id = request.data["department_id"]
        if "designation" in request.data:
            obj.designation = request.data["designation"]
        if "contact_number" in request.data:
            obj.contact_number = request.data["contact_number"]
        if "address" in request.data:
            obj.address = request.data["address"]
        if "joining_date" in request.data:
            obj.joining_date = request.data["joining_date"] or None
        obj.save()
        u = obj.user
        for field in ("first_name", "last_name", "email", "username"):
            if field in request.data:
                setattr(u, field, request.data[field])
        u.save()
        return Response({"status": "updated"})

    def delete(self, request, pk):
        obj = self.get_object(pk)
        if not obj:
            return Response({"error": "Not found"}, status=404)
from academics.models import Material
from academics.serializers import MaterialSerializer

class MaterialUploadView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def post(self, request):
        serializer = MaterialSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MaterialListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        subject_id = request.query_params.get("subject_id")
        if not subject_id:
            return Response({"error": "subject_id is required"}, status=status.HTTP_400_BAD_REQUEST)
        materials = Material.objects.filter(subject_id=subject_id).order_by("-uploaded_at")
        serializer = MaterialSerializer(materials, many=True)
        return Response(serializer.data)

class StudentSubjectsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        try:
            student = Student.objects.select_related("course", "current_semester").get(user=user)
            if not student.current_semester:
                return Response([])
            subjects = Subject.objects.filter(
                course=student.course, 
                semester=student.current_semester
            ).select_related("faculty__user").order_by("subject_name")
            return Response([{
                "id": s.id, 
                "subject_name": s.subject_name,
                "faculty_name": f"{s.faculty.user.first_name} {s.faculty.user.last_name}".strip() or s.faculty.user.username
            } for s in subjects])
        except Student.DoesNotExist:
            return Response([])
class FacultyMaterialListView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request):
        try:
            faculty = Faculty.objects.get(user=request.user)
            materials = Material.objects.filter(subject__faculty=faculty).select_related("subject").order_by("-uploaded_at")
            serializer = MaterialSerializer(materials, many=True)
            return Response(serializer.data)
        except Faculty.DoesNotExist:
            return Response({"error": "Faculty not found"}, status=404)
class MaterialDetailView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get_object(self, pk, user):
        try:
            return Material.objects.get(pk=pk, subject__faculty__user=user)
        except Material.DoesNotExist:
            return None

    def get(self, request, pk):
        obj = self.get_object(pk, request.user)
        if not obj: return Response(status=404)
        return Response(MaterialSerializer(obj).data)

    def patch(self, request, pk):
        obj = self.get_object(pk, request.user)
        if not obj: return Response(status=404)
        serializer = MaterialSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        obj = self.get_object(pk, request.user)
        if not obj: return Response(status=404)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
