from rest_framework import serializers
from .models import Attendance

#faculty Add attendance
class AttendanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attendance
        fields = [
            'student',
            'subject',
            'semester',
            'date',
            'status',
            'lecture_session'
        ]


#Student view attendance
class StudentAttendanceSerializer(serializers.ModelSerializer):

    subject_name = serializers.CharField(source="subject.subject_name")
    faculty_name = serializers.CharField(source="subject.faculty.user.get_full_name", read_only=True)
    course_name = serializers.CharField(source="semester.course.course_name", read_only=True)
    semester_number = serializers.IntegerField(source="semester.semester_number", read_only=True)

    class Meta:
        model = Attendance
        fields = [
            "id",
            "subject_name",
            "faculty_name",
            "course_name",
            "semester_number",
            "date",
            "status",
            "lecture_session"
        ]

#Admin view attendance
class AdminAttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.user.get_full_name", read_only=True)
    student_roll = serializers.CharField(source="student.roll_no", read_only=True)
    subject_name = serializers.CharField(source="subject.subject_name", read_only=True)
    semester_number = serializers.IntegerField(source="semester.semester_number", read_only=True)
    course_name = serializers.CharField(source="semester.course.course_name", read_only=True)

    class Meta:
        model = Attendance
        fields = [
            "id",
            "student",
            "student_name",
            "student_roll",
            "subject",
            "subject_name",
            "semester",
            "semester_number",
            "course_name",
            "date",
            "status",
            "lecture_session"
        ]
