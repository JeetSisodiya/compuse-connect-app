import { Stack } from 'expo-router';

import { useTheme } from '@/context/ThemeContext';

export default function AdminLayout() {
  const t = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: t.card },
        headerTintColor: t.primary,
        headerTitleStyle: { color: t.text },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="create-student" options={{ title: 'Add New Student' }} />
      <Stack.Screen name="create-faculty" options={{ title: 'Add New Faculty' }} />
      <Stack.Screen name="create-course" options={{ title: 'Add New Course' }} />
      <Stack.Screen name="create-department" options={{ title: 'Add New Department' }} />
      <Stack.Screen name="create-subject" options={{ title: 'Add New Subject' }} />
      <Stack.Screen name="create-announcement" options={{ title: 'Create Announcement' }} />
      <Stack.Screen name="edit-student" options={{ title: 'Update Student' }} />
      <Stack.Screen name="edit-faculty" options={{ title: 'Update Faculty' }} />
      <Stack.Screen name="edit-announcement" options={{ title: 'Update Announcement' }} />
      <Stack.Screen name="manage-students" options={{ title: 'Manage Students' }} />
      <Stack.Screen name="manage-faculty" options={{ title: 'Manage Faculty' }} />
      <Stack.Screen name="manage-courses" options={{ title: 'Manage Courses' }} />
      <Stack.Screen name="manage-departments" options={{ title: 'Manage Departments' }} />
      <Stack.Screen name="manage-subjects" options={{ title: 'Manage Subjects' }} />
      <Stack.Screen name="manage-attendance" options={{ title: 'Attendance Logs' }} />
      <Stack.Screen name="manage-submissions" options={{ title: 'Assignment Submissions' }} />
      <Stack.Screen name="manage-announcements" options={{ title: 'Manage Announcements' }} />
      <Stack.Screen name="manage-results" options={{ title: 'Manage Results' }} />
      <Stack.Screen name="student-results" options={{ title: 'Student Marksheet' }} />
      <Stack.Screen name="student-success" options={{ title: 'Success', headerLeft: () => null }} />
      <Stack.Screen name="faculty-success" options={{ title: 'Success', headerLeft: () => null }} />
    </Stack>
  );
}
