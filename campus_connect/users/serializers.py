from rest_framework import serializers
from django.db import transaction
from users.models import User
from academics.models import Student, Faculty, Course


class CreateStudentSerializer(serializers.Serializer):
    username = serializers.CharField()
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(required=False, allow_blank=True, default="")
    last_name = serializers.CharField(required=False, allow_blank=True, default="")
    gender = serializers.CharField(required=False, allow_blank=True, default="Not Specified")
    course_id = serializers.IntegerField()
    contact_number = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    date_of_birth = serializers.DateField(required=False, allow_null=True)
    blood_group = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    address = serializers.CharField(required=False, allow_blank=True, allow_null=True)

    def create(self, validated_data):
        with transaction.atomic():
            email = (validated_data.get("email") or "").strip()
            if not email:
                email = f"{validated_data['username']}@campus.local"

            user = User.objects.create_user(
                username=validated_data["username"],
                email=email,
                password=validated_data["password"],
                role="STUDENT",
            )
            user.first_name = validated_data.get("first_name") or ""
            user.last_name = validated_data.get("last_name") or ""
            user.save(
                update_fields=["first_name", "last_name"]
            )

            course = Course.objects.get(id=validated_data["course_id"])
            from academics.models import Semester
            semester1, _ = Semester.objects.get_or_create(course=course, semester_number=1)
            
            last_student = Student.objects.order_by('id').last()
            new_id = last_student.id + 1 if last_student else 1
            generated_roll_no = f"ENR{str(new_id).zfill(6)}"

            Student.objects.create(
                user=user,
                roll_no=generated_roll_no,
                gender=validated_data.get("gender") or "Not Specified",
                course=course,
                current_semester=semester1,
                contact_number=validated_data.get("contact_number"),
                date_of_birth=validated_data.get("date_of_birth"),
                blood_group=validated_data.get("blood_group"),
                address=validated_data.get("address"),
            )
            return user


class CreateFacultySerializer(serializers.Serializer):
    username = serializers.CharField()
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(required=False, allow_blank=True, default="")
    last_name = serializers.CharField(required=False, allow_blank=True, default="")
    department_id = serializers.IntegerField()
    designation = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    contact_number = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    address = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    joining_date = serializers.DateField(required=False, allow_null=True)

    def create(self, validated_data):
        with transaction.atomic():
            email = (validated_data.get("email") or "").strip()
            if not email:
                email = f"{validated_data['username']}@campus.local"

            user = User.objects.create_user(
                username=validated_data["username"],
                email=email,
                password=validated_data["password"],
                role="FACULTY",
            )
            user.first_name = validated_data.get("first_name") or ""
            user.last_name = validated_data.get("last_name") or ""
            user.save(update_fields=["first_name", "last_name"])

            Faculty.objects.create(
                user=user,
                department_id=validated_data["department_id"],
                designation=validated_data.get("designation"),
                contact_number=validated_data.get("contact_number"),
                address=validated_data.get("address"),
                joining_date=validated_data.get("joining_date"),
            )

            return user