from django.db import models
from academics.models import Student, Subject, Semester

# Create your models here.
class Attendance(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    semester = models.ForeignKey(Semester, on_delete=models.CASCADE)
    date = models.DateField()
    status = models.BooleanField()  # True = Present, False = Absent
    lecture_session = models.IntegerField(default=1) # 1, 2, 3, 4, 5

    def __str__(self):
        return f"{self.student} - {self.date}"

    class Meta:
        unique_together = ('student', 'subject', 'date', 'lecture_session')