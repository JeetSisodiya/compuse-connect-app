from django.urls import path
from .views import FacultyAnnouncementView, StudentAnnouncementView, AdminAnnouncementListView, FacultyAnnouncementListView, AnnouncementDetailView

urlpatterns = [
    path("faculty/create/", FacultyAnnouncementView.as_view()),
    path("faculty/view/", FacultyAnnouncementListView.as_view()),
    path("student/view/", StudentAnnouncementView.as_view()),
    path("admin/list/", AdminAnnouncementListView.as_view()),
    path("admin/<int:pk>/", AnnouncementDetailView.as_view()),

]