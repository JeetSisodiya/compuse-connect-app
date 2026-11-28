from django.urls import path
from .views import (
    MarkAttendanceView, StudentAttendanceView, FacultyAttendanceByDateView, 
    FacultyCompletedSessionsView, AdminAttendanceListView, AdminAttendanceDetailView
)

urlpatterns = [
    path('faculty/mark-attendance/', MarkAttendanceView.as_view()),
    path('faculty/view-by-date/', FacultyAttendanceByDateView.as_view()),
    path('faculty/completed-sessions/', FacultyCompletedSessionsView.as_view()),
    path("student/view/", StudentAttendanceView.as_view()),
    path('admin/list/', AdminAttendanceListView.as_view()),
    path('admin/<int:pk>/', AdminAttendanceDetailView.as_view()),
]