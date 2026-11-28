import { Stack } from 'expo-router';

import { useTheme } from '@/context/ThemeContext';

export default function StudentLayout() {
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
      <Stack.Screen name="leave" options={{ title: 'Apply for Leave' }} />
      <Stack.Screen name="results-detail" options={{ title: 'Result Breakdown', headerShown: false }} />
      <Stack.Screen name="materials/subjects" options={{ title: 'Study Materials' }} />
      <Stack.Screen name="materials/list" options={{ title: 'Documents' }} />
      <Stack.Screen name="feedback" options={{ title: 'Feedback' }} />
    </Stack>
  );
}
