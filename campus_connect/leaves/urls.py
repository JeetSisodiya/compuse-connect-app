from django.urls import path
from .views import FacultyLeaveRequestView,StudentLeaveRequestView,AdminLeaveListView,UpdateLeaveStatusView

urlpatterns = [
    path("faculty/request/", FacultyLeaveRequestView.as_view()),
    path("student/request/", StudentLeaveRequestView.as_view()),
    path("admin/list/", AdminLeaveListView.as_view()),
    path("admin/update/<int:pk>/", UpdateLeaveStatusView.as_view()),
]