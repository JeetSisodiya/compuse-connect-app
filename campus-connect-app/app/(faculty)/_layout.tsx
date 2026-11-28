import { Stack } from 'expo-router';

import { useTheme } from '@/context/ThemeContext';

export default function FacultyLayout() {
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
      <Stack.Screen name="assignments" options={{ title: 'Assignments' }} />
      <Stack.Screen name="edit-assignment" options={{ title: 'Update Assignment' }} />
      <Stack.Screen name="upload-assignment" options={{ title: 'New Assignment' }} />
      <Stack.Screen name="upload-results" options={{ title: 'Publish Results' }} />
      <Stack.Screen name="upload-material" options={{ title: 'Upload Material' }} />
      <Stack.Screen name="edit-material" options={{ title: 'Update Material' }} />
      <Stack.Screen name="manage-materials" options={{ title: 'Study Materials' }} />
      <Stack.Screen name="announcement" options={{ title: 'Create Announcement' }} />
      <Stack.Screen name="leave" options={{ title: 'Manage Leaves' }} />
      <Stack.Screen name="apply-leave" options={{ title: 'Apply for Leave' }} />
      <Stack.Screen name="assignment-submissions" options={{ title: 'Submissions' }} />
      <Stack.Screen name="attendance-success" options={{ title: 'Submission Success', headerShown: false }} />
    </Stack>
  );
}
