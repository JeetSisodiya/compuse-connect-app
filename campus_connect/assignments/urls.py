from django.urls import path
from .views import (
    AdminSubmissionListView,
    AdminUpdateSubmissionStatusView,
    FacultyAssignmentListView,
    FacultySubmissionListView,
    FacultyUpdateSubmissionStatusView,
    StudentAssignmentListView,
    SubmitAssignmentView,
    UploadAssignmentView,
    FacultyAssignmentDetailView,
)

urlpatterns = [
    # Faculty
    path("faculty/upload/", UploadAssignmentView.as_view()),
    path("faculty/list/", FacultyAssignmentListView.as_view()),
    path("faculty/assignments/<int:pk>/", FacultyAssignmentDetailView.as_view()),
    path("faculty/submissions/<int:assignment_id>/", FacultySubmissionListView.as_view()),
    path("faculty/submissions/<int:submission_id>/status/", FacultyUpdateSubmissionStatusView.as_view()),

    # Student
    path("student/list/", StudentAssignmentListView.as_view()),
    path("student/submit/", SubmitAssignmentView.as_view()),

    # Admin
    path("admin/submissions/", AdminSubmissionListView.as_view()),
    path("admin/submissions/<int:submission_id>/status/", AdminUpdateSubmissionStatusView.as_view()),
]
