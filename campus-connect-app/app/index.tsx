import { Redirect, useRootNavigationState } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function Index() {
  const { user, ready } = useAuth();
  const t = useTheme();
  const navState = useRootNavigationState();

  if (!ready || !navState?.key) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: t.background,
        }}
      >
        <ActivityIndicator size="large" color={t.primary} />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  if (user.role === 'STUDENT') {
    return <Redirect href="/(student)/(tabs)/dashboard" />;
  }
  if (user.role === 'FACULTY') {
    return <Redirect href="/(faculty)/(tabs)/dashboard" />;
  }
  return <Redirect href="/(admin)/(tabs)/dashboard" />;
}
