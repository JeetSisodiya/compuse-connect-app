from django.urls import path
from .views import StudentFeedbackView,AdminFeedbackListView

urlpatterns = [
    path("student/submit/", StudentFeedbackView.as_view()),
    path("admin/list/", AdminFeedbackListView.as_view()),
]