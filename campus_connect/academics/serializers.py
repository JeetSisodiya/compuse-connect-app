from rest_framework import serializers
from .models import Course, Semester, Subject, Faculty, Department, Material

class MaterialSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.subject_name', read_only=True)
    
    class Meta:
        model = Material
        fields = ["id", "title", "subject", "subject_name", "file", "uploaded_at", "description"]
        read_only_fields = ["uploaded_at"]

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ["id", "name"]

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ["id", "course_name", "duration_years"]

    def create(self, validated_data):
        course = super().create(validated_data)
        sem_count = course.duration_years * 2
        for i in range(1, sem_count + 1):
            Semester.objects.create(semester_number=i, course=course)
        return course


class SemesterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Semester
        fields = ["id", "semester_number", "course"]

class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = ["id", "subject_name", "course", "faculty", "semester"]
        validators = [
            serializers.UniqueTogetherValidator(
                queryset=Subject.objects.all(),
                fields=['subject_name', 'semester'],
                message="Subject already exists"
            )
        ]

class FacultyListSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = Faculty
        fields = ["id", "department", "name"]

    def get_name(self, obj):
        u = obj.user
        return f"{u.first_name} {u.last_name}".strip() or u.username
