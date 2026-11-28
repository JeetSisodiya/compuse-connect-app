from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from users.permissions import IsFaculty, IsStudent, IsAdmin
from .models import Assignment, Submission
from .serializers import (
    AssignmentSerializer,
    FacultyAssignmentListSerializer,
    StudentAssignmentSerializer,
    SubmissionSerializer,
    FacultySubmissionSerializer,
    AdminSubmissionSerializer,
    AdminSubmissionStatusSerializer,
)
from academics.models import Faculty, Student


# assignment upload (Faculty)
class UploadAssignmentView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def post(self, request):
        serializer = AssignmentSerializer(data=request.data)

        if serializer.is_valid():
            subject = serializer.validated_data["subject"]

            if subject.faculty.user != request.user:
                return Response(
                    {"error": "You can only upload assignments for your subjects."},
                    status=403
                )

            serializer.save()

            return Response(
                {"message": "Assignment uploaded successfully"},
                status=201
            )

        return Response(serializer.errors, status=400)


# Faculty: read-only submission list per assignment
class FacultySubmissionListView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request, assignment_id):
        try:
            assignment = Assignment.objects.select_related(
                "subject__faculty__user"
            ).get(id=assignment_id)
        except Assignment.DoesNotExist:
            return Response({"error": "Assignment not found"}, status=404)

        if assignment.subject.faculty.user != request.user:
            return Response({"error": "Forbidden"}, status=403)

        submissions = Submission.objects.filter(assignment_id=assignment_id)
        serializer = FacultySubmissionSerializer(submissions, many=True)
        return Response(serializer.data)


# Faculty: Accept or Reject a submission (only for assignments they own)
class FacultyUpdateSubmissionStatusView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def patch(self, request, submission_id):
        try:
            submission = Submission.objects.select_related(
                "assignment__subject__faculty__user"
            ).get(id=submission_id)
        except Submission.DoesNotExist:
            return Response({"error": "Submission not found"}, status=404)

        # Ensure faculty only manages their own assignments
        if submission.assignment.subject.faculty.user != request.user:
            return Response({"error": "Forbidden"}, status=403)

        serializer = AdminSubmissionStatusSerializer(
            submission, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response({"message": f"Submission marked as {submission.status}"})

        return Response(serializer.errors, status=400)


# Faculty: list all my assignments
class FacultyAssignmentListView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get(self, request):
        faculty = Faculty.objects.get(user=request.user)
        assignments = (
            Assignment.objects.filter(subject__faculty=faculty)
            .select_related("subject")
            .order_by("-created_at")
        )
        return Response(
            FacultyAssignmentListSerializer(assignments, many=True).data
        )


class FacultyAssignmentDetailView(APIView):
    permission_classes = [IsAuthenticated, IsFaculty]

    def get_object(self, pk, user):
        try:
            return Assignment.objects.select_related("subject__faculty").get(
                pk=pk, subject__faculty__user=user
            )
        except Assignment.DoesNotExist:
            return None

    def get(self, request, pk):
        obj = self.get_object(pk, request.user)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        return Response(AssignmentSerializer(obj).data)

    def patch(self, request, pk):
        obj = self.get_object(pk, request.user)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        
        serializer = AssignmentSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        obj = self.get_object(pk, request.user)
        if not obj:
            return Response({"error": "Not found"}, status=404)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# Student: list all assignments for enrolled semester
class StudentAssignmentListView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):
        try:
            student = Student.objects.get(user=request.user)
        except Student.DoesNotExist:
            return Response({"error": "Student profile not found"}, status=404)

        assignments = Assignment.objects.filter(
            subject__course=student.course
        ).select_related("subject__faculty__user").order_by("-created_at")

        serializer = StudentAssignmentSerializer(
            assignments,
            many=True,
            context={"student": student}
        )

        return Response(serializer.data)


# Student: submit assignment file
class SubmitAssignmentView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def post(self, request):
        try:
            student = Student.objects.get(user=request.user)
        except Student.DoesNotExist:
            return Response(
                {"error": "Student profile not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = SubmissionSerializer(data=request.data, context={"student": student})

        if serializer.is_valid():
            serializer.save(student=student)
            return Response(
                {"message": "Assignment submitted successfully"},
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# Admin: list all submissions across all assignments
class AdminSubmissionListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        submissions = (
            Submission.objects.select_related(
                "assignment__subject", "student__user"
            ).order_by("-submitted_at")
        )
        serializer = AdminSubmissionSerializer(
            submissions, many=True, context={"request": request}
        )
        return Response(serializer.data)


# Admin: Accept or Reject a submission
class AdminUpdateSubmissionStatusView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def patch(self, request, submission_id):
        try:
            submission = Submission.objects.get(id=submission_id)
        except Submission.DoesNotExist:
            return Response({"error": "Submission not found"}, status=404)

        serializer = AdminSubmissionStatusSerializer(
            submission, data=request.data, partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response({"message": f"Submission marked as {submission.status}"})

        return Response(serializer.errors, status=400)