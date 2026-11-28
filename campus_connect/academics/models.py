from django.db import models
from users.models import User

# Create your models here.
class Course(models.Model):
    course_name = models.CharField(max_length=50, unique=True)
    duration_years = models.IntegerField()

    def __str__(self):
        return self.course_name


class Semester(models.Model):
    semester_number = models.IntegerField()
    course = models.ForeignKey(Course, on_delete=models.CASCADE)

    def __str__(self):
        return f"Semester {self.semester_number} ({self.course.course_name})"

class Student(models.Model):
    GENDER_CHOICES = [
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
        ('Not Specified', 'Not Specified'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    roll_no = models.CharField(max_length=20, unique=True)
    gender = models.CharField(max_length=20, choices=GENDER_CHOICES, default='Not Specified')
    course = models.ForeignKey(Course, on_delete=models.CASCADE)
    current_semester = models.ForeignKey(
        "Semester",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="enrolled_students",
    )
    contact_number = models.CharField(max_length=15, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    blood_group = models.CharField(max_length=5, blank=True, null=True)
    address = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.roll_no
    
class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)
    def __str__(self): return self.name

class Faculty(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True)
    designation = models.CharField(max_length=50, blank=True, null=True)
    contact_number = models.CharField(max_length=15, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    joining_date = models.DateField(blank=True, null=True)

    def __str__(self):
        return self.user.username

class Subject(models.Model):
    subject_name = models.CharField(max_length=100)
    course = models.ForeignKey(Course, on_delete=models.CASCADE)
    faculty = models.ForeignKey(Faculty, on_delete=models.CASCADE)
    semester = models.ForeignKey(Semester, on_delete=models.CASCADE)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['subject_name', 'semester'],
                name='unique_subject_per_semester'
            )
        ]

    def __str__(self):
        return self.subject_name

class Material(models.Model):
    title = models.CharField(max_length=200)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='materials')
    file = models.FileField(upload_to='materials/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.title} ({self.subject.subject_name})"
