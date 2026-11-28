import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NavigationThemeBridge } from '@/components/NavigationThemeBridge';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeContextProvider } from '@/context/ThemeContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeContextProvider>
        <AuthProvider>
          <NavigationThemeBridge>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="login" />
              <Stack.Screen name="(student)" />
              <Stack.Screen name="(faculty)" />
              <Stack.Screen name="(admin)" />
              <Stack.Screen name="personal-info" />
            </Stack>
            <StatusBar style="auto" />
          </NavigationThemeBridge>
        </AuthProvider>
      </ThemeContextProvider>
    </SafeAreaProvider>
  );
}
