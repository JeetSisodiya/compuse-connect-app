from rest_framework import serializers
from .models import Assignment, Submission


# faculty upload assignment serializer
class AssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assignment
        fields = [
            'id',
            'subject',
            'semester',
            'title',
            'description',
            'file',
            'due_date',
        ]


# faculty view submission (read-only)
class FacultySubmissionSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Submission
        fields = [
            "id",
            "student_name",
            "file",
            "submitted_at",
            "status",
        ]

    def get_student_name(self, obj):
        user = obj.student.user
        return f"{user.first_name} {user.last_name}"


class FacultyAssignmentListSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source="subject.subject_name")
    course_name = serializers.CharField(source="subject.course.course_name", read_only=True)
    semester_number = serializers.IntegerField(source="semester.semester_number", read_only=True)
    total_students = serializers.SerializerMethodField()

    class Meta:
        model = Assignment
        fields = [
            "id",
            "title",
            "due_date",
            "subject_name",
            "course_name",
            "semester_number",
            "total_students",
        ]

    def get_total_students(self, obj):
        from academics.models import Student
        return Student.objects.filter(course=obj.subject.course).count()


# Admin: list all submissions for review
class AdminSubmissionSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    assignment_title = serializers.CharField(source="assignment.title", read_only=True)
    subject_name = serializers.CharField(source="assignment.subject.subject_name", read_only=True)
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Submission
        fields = [
            "id",
            "assignment_title",
            "subject_name",
            "student_name",
            "file",
            "file_url",
            "submitted_at",
            "status",
            "remarks",
        ]

    def get_student_name(self, obj):
        u = obj.student.user
        return f"{u.first_name} {u.last_name}".strip() or u.username

    def get_file_url(self, obj):
        request = self.context.get("request")
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return None


# Admin: update status of a submission
class AdminSubmissionStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Submission
        fields = ["status", "remarks"]


# student view assignment serializer
class StudentAssignmentSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source="subject.subject_name")
    faculty_name = serializers.SerializerMethodField()
    submitted = serializers.SerializerMethodField()
    submission_id = serializers.SerializerMethodField()
    submission_status = serializers.SerializerMethodField()
    submission_remarks = serializers.SerializerMethodField()

    class Meta:
        model = Assignment
        fields = [
            "id",
            "title",
            "description",
            "file",
            "due_date",
            "subject_name",
            "faculty_name",
            "submitted",
            "submission_id",
            "submission_status",
            "submission_remarks",
        ]

    def get_faculty_name(self, obj):
        try:
            faculty = obj.subject.faculty.user
            return f"{faculty.first_name} {faculty.last_name}".strip() or faculty.username
        except Exception:
            return "Unknown"

    def _submission(self, obj):
        student = self.context.get("student")
        if not student:
            return None
        return Submission.objects.filter(assignment=obj, student=student).first()

    def get_submitted(self, obj):
        return self._submission(obj) is not None

    def get_submission_id(self, obj):
        sub = self._submission(obj)
        return sub.id if sub else None

    def get_submission_status(self, obj):
        sub = self._submission(obj)
        return sub.status if sub else None

    def get_submission_remarks(self, obj):
        sub = self._submission(obj)
        return sub.remarks if sub else None


# student submission serializer
class SubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Submission
        fields = ["id", "assignment", "file", "submitted_at"]
        read_only_fields = ["submitted_at"]

    def validate(self, data):
        student = self.context["student"]
        assignment = data.get("assignment")

        if Submission.objects.filter(student=student, assignment=assignment).exists():
            raise serializers.ValidationError("You have already submitted this assignment.")

        return data