from django.contrib import admin
from .models import Course, Semester, Student, Faculty, Subject

# Register your models here.
admin.site.register(Course)
admin.site.register(Semester)
admin.site.register(Student)
admin.site.register(Faculty)
admin.site.register(Subject)