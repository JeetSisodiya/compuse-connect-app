from django.db import models
from users.models import User

# Create your models here.
class Announcement(models.Model):
    TARGET_CHOICES = (
        ('ALL', 'All'),
        ('STUDENT', 'Student'),
        ('FACULTY', 'Faculty'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=150)
    message = models.TextField()
    target_role = models.CharField(max_length=10, choices=TARGET_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title