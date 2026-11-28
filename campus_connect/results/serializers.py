from rest_framework import serializers
from .models import Result

#result
class ResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = Result
        fields = [
            "id",
            "student",
            "subject",
            "semester",
            "marks",
            "max_marks",
            "grade"
        ]

class AdminResultSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.user.get_full_name", read_only=True)
    student_roll = serializers.CharField(source="student.roll_no", read_only=True)
    subject_name = serializers.CharField(source="subject.subject_name", read_only=True)
    course_name = serializers.CharField(source="subject.course.course_name", read_only=True)
    semester_number = serializers.IntegerField(source="semester.semester_number", read_only=True)

    class Meta:
        model = Result
        fields = [
            "id", "student", "student_name", "student_roll",
            "subject", "subject_name", "course_name",
            "semester", "semester_number",
            "marks", "max_marks", "grade"
        ]



#student view result
class StudentResultSerializer(serializers.ModelSerializer):

    subject_name = serializers.CharField(source="subject.subject_name")
    faculty_name = serializers.SerializerMethodField()

    def get_faculty_name(self, obj):
        try:
            return obj.subject.faculty.user.get_full_name()
        except:
            return "Unknown Faculty"

    class Meta:
        model = Result
        fields = [
            "id",
            "subject_name",
            "faculty_name",
            "marks",
            "max_marks",
            "grade"
        ]