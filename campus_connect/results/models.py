from django.db import models
from academics.models import Student, Subject, Semester

# Create your models here.

class Result(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    semester = models.ForeignKey(Semester, on_delete=models.CASCADE)
    marks = models.PositiveIntegerField()
    max_marks = models.PositiveIntegerField(default=100)
    grade = models.CharField(max_length=5)

    def __str__(self):
        return f"{self.student} - {self.subject}"