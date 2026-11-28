from django.urls import path

from .views import (
    AdminOnlyView,
    AdminStatsView,
    CreateFacultyView,
    CreateStudentView,
    FacultyOnlyView,
    StudentOnlyView,
    ProfileInfoView,
    ChangePasswordView,
)

urlpatterns = [
    path("admin-test/", AdminOnlyView.as_view()),
    path("admin/stats/", AdminStatsView.as_view()),
    path("faculty-test/", FacultyOnlyView.as_view()),
    path("student-test/", StudentOnlyView.as_view()),
    path("admin/create-student/", CreateStudentView.as_view()),
    path("admin/create-faculty/", CreateFacultyView.as_view()),
    path("me/profile/", ProfileInfoView.as_view()),
    path("change-password/", ChangePasswordView.as_view()),
]