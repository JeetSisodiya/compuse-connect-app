from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from academics.models import Course, Semester, Department, Faculty, Student, Subject
from attendance.models import Attendance
from results.models import Result
from datetime import date

User = get_user_model()

class CampusConnectIntegrationTests(APITestCase):
    def setUp(self):
        # Create an admin user for authentication
        self.admin_user = User.objects.create_user(
            username='admin_test',
            password='adminpassword',
            role='ADMIN',
            is_staff=True,
            is_superuser=True
        )
        self.client.force_authenticate(user=self.admin_user)

    def test_core_system_flow(self):
        # 1. Create Department
        dept_response = self.client.post('/api/academics/departments/', {'name': 'Computer Science'})
        self.assertEqual(dept_response.status_code, status.HTTP_201_CREATED)
        dept_id = dept_response.data['id']

        # 2. Create Course (This automatically creates Semesters in the signal/serializer)
        course_response = self.client.post('/api/academics/courses/', {
            'course_name': 'B.Tech CSE',
            'duration_years': 4
        })
        self.assertEqual(course_response.status_code, status.HTTP_201_CREATED)
        course_id = course_response.data['id']
        
        # Verify semesters were created
        semesters = Semester.objects.filter(course_id=course_id)
        self.assertEqual(semesters.count(), 8)
        sem1_id = semesters.get(semester_number=1).id

        # 3. Create Faculty (Testing the new compulsory fields from earlier)
        faculty_response = self.client.post('/api/users/admin/create-faculty/', {
            'first_name': 'Alan',
            'last_name': 'Turing',
            'username': 'alan_t',
            'password': 'password123',
            'email': 'alan@test.com',
            'contact_number': '1234567890',
            'designation': 'Professor',
            'department_id': dept_id
        })
        self.assertEqual(faculty_response.status_code, status.HTTP_201_CREATED)
        
        faculty = Faculty.objects.get(user__username='alan_t')
        
        # 4. Create Student (Testing the new compulsory fields from earlier)
        student_response = self.client.post('/api/users/admin/create-student/', {
            'first_name': 'Ada',
            'last_name': 'Lovelace',
            'username': 'ada_l',
            'password': 'password123',
            'email': 'ada@test.com',
            'contact_number': '0987654321',
            'address': 'London',
            'date_of_birth': '1815-12-10',
            'course_id': course_id
        })
        self.assertEqual(student_response.status_code, status.HTTP_201_CREATED)
        
        student = Student.objects.get(user__username='ada_l')

        # 5. Create Subjects
        sub1_response = self.client.post('/api/academics/subjects/', {
            'subject_name': 'Algorithms',
            'course': course_id,
            'faculty': faculty.id,
            'semester': sem1_id
        })
        self.assertEqual(sub1_response.status_code, status.HTTP_201_CREATED)
        sub1_id = sub1_response.data['id']

        sub2_response = self.client.post('/api/academics/subjects/', {
            'subject_name': 'Data Structures',
            'course': course_id,
            'faculty': faculty.id,
            'semester': sem1_id
        })
        self.assertEqual(sub2_response.status_code, status.HTTP_201_CREATED)
        sub2_id = sub2_response.data['id']

        # 6. Test Attendance (Testing the new unique_together constraint)
        # Authenticate as faculty to mark attendance
        self.client.force_authenticate(user=faculty.user)
        
        att1_response = self.client.post('/api/attendance/faculty/mark-attendance/', {
            'common': {
                'subject': sub1_id,
                'semester': sem1_id,
                'date': '2026-05-01'
            },
            'records': [{'student': student.id, 'status': True}]
        }, format='json')
        self.assertEqual(att1_response.status_code, status.HTTP_201_CREATED)

        # Mark attendance for the SAME student on the SAME date but DIFFERENT subject.
        # This should succeed now because we changed unique_together to include 'subject'.
        att2_response = self.client.post('/api/attendance/faculty/mark-attendance/', {
            'common': {
                'subject': sub2_id,
                'semester': sem1_id,
                'date': '2026-05-01'
            },
            'records': [{'student': student.id, 'status': False}]
        }, format='json')
        self.assertEqual(att2_response.status_code, status.HTTP_201_CREATED)

        # 7. Test Results Upload
        result_response = self.client.post('/api/results/faculty/upload/', {
            'student': student.id,
            'subject': sub1_id,
            'semester': sem1_id,
            'marks': 95
        }, format='json')
        self.assertEqual(result_response.status_code, status.HTTP_201_CREATED)
        
        # Verify the result was saved correctly
        result = Result.objects.get(student=student, subject_id=sub1_id)
        self.assertEqual(result.marks, 95)
        self.assertEqual(result.grade, 'A') # Assuming A for >90

        # 8. Test Admin editing username (Testing the new feature)
        self.client.force_authenticate(user=self.admin_user)
        edit_response = self.client.patch(f'/api/academics/students/{student.id}/', {
            'username': 'ada_lovelace_updated'
        })
        self.assertEqual(edit_response.status_code, status.HTTP_200_OK)
        
        # Refresh student user from DB to verify username changed
        student.user.refresh_from_db()
        self.assertEqual(student.user.username, 'ada_lovelace_updated')
