from django.urls import path
from .views import UploadResultView,StudentResultView,StudentResultSummaryView,AdminResultListView,AdminResultDetailView

urlpatterns = [
    path("faculty/upload/", UploadResultView.as_view()),
    path("student/view/", StudentResultView.as_view()),
    path("student/summary/", StudentResultSummaryView.as_view()),
    path("admin/list/", AdminResultListView.as_view()),
    path("admin/<int:pk>/", AdminResultDetailView.as_view()),
]