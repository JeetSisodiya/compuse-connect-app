import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import axios from 'axios';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { getApiBaseUrl } from '@/lib/api';
import type { UserRole } from '@/types/auth';

function loginErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return `Cannot reach the server at ${getApiBaseUrl()}. Please check your connection.`;
    }
    if (err.response.status === 401 || err.response.status === 400) {
      const data = err.response.data as Record<string, unknown> | undefined;
      const detail = typeof data?.detail === 'string' ? data.detail : null;
      
      if (detail === 'No active account found with the given credentials') {
        return 'Invalid username or password. Please try again.';
      }
      if (detail) return detail;
      
      const nonField = Array.isArray(data?.non_field_errors) ? String(data.non_field_errors[0]) : null;
      if (nonField) return nonField;

      return 'Invalid username or password. Please try again.';
    }
    return `Server error (${err.response.status}). Please try again later.`;
  }
  return 'Something went wrong. Please try again.';
}

export default function LoginScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasError = Boolean(error);

  const goRoleHome = useCallback(
    (role: UserRole) => {
      if (role === 'STUDENT') router.replace('/(student)/(tabs)/dashboard');
      else if (role === 'FACULTY') router.replace('/(faculty)/(tabs)/dashboard');
      else router.replace('/(admin)/(tabs)/dashboard');
    },
    [router],
  );

  const onSubmit = async () => {
    setError(null);
    if (!username.trim() || !password) {
      setError('Please enter username and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(username.trim(), password);
      goRoleHome(user.role);
    } catch (e) {
      setError(loginErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: t.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
        bounces={false}
      >
        <View
          style={[
            styles.hero,
            {
              backgroundColor: t.heroBackground,
              paddingTop: insets.top + 24,
              paddingBottom: 48,
            },
          ]}
        >
          <View style={styles.heroRow}>
            <View style={[styles.logoCircle, { borderColor: t.onPrimary }]}>
              <Text style={[styles.logoLetter, { color: t.onPrimary }]}>C</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.appTitle, { color: t.onPrimary }]}>
                Campus Connect
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.wave, { backgroundColor: t.waveClip }]}>
          <View
            style={[
              styles.waveBump,
              {
                backgroundColor: t.heroBackground,
              },
            ]}
          />
        </View>

        <View style={[styles.form, { backgroundColor: t.background }]}>
          {hasError ? (
            <View
              style={[
                styles.errorBanner,
                { backgroundColor: t.errorBackground },
              ]}
            >
              <Ionicons name="alert-circle" size={20} color={t.error} />
              <Text style={[styles.errorText, { color: t.error }]}>{error}</Text>
            </View>
          ) : null}

          <Text style={[styles.label, { color: t.textSecondary }]}>Username</Text>
          <View
            style={[
              styles.inputRow,
              {
                backgroundColor: t.card,
                borderColor: hasError ? t.error : t.border,
              },
            ]}
          >
            <Ionicons name="person-outline" size={20} color={t.textMuted} />
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="Username"
              placeholderTextColor={t.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              style={[styles.input, { color: t.text }]}
            />
          </View>

          <Text style={[styles.label, { color: t.textSecondary, marginTop: 16 }]}>
            Password
          </Text>
          <View
            style={[
              styles.inputRow,
              {
                backgroundColor: t.card,
                borderColor: hasError ? t.error : t.border,
              },
            ]}
          >
            <Ionicons name="lock-closed-outline" size={20} color={t.textMuted} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={t.textMuted}
              secureTextEntry={!showPassword}
              style={[styles.input, { color: t.text }]}
            />
            <Pressable onPress={() => setShowPassword((s) => !s)} hitSlop={8}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color={t.textMuted}
              />
            </Pressable>
          </View>

          <Pressable
            onPress={onSubmit}
            disabled={loading}
            style={({ pressed }) => [
              styles.primaryBtn,
              {
                backgroundColor: t.primary,
                opacity: loading ? 0.7 : pressed ? 0.9 : 1,
              },
            ]}
          >
            <Text style={[styles.primaryBtnText, { color: t.onPrimary }]}>
              {hasError ? 'Try again' : 'Sign in'}
              {!hasError ? ' →' : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => Linking.openURL('mailto:admin@campus.local')}
            style={styles.footerLink}
          >
            <Text style={[styles.footerLinkText, { color: t.primary }]}>
              Issue logging in? Contact admin
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 24,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    fontSize: 26,
    fontWeight: '700',
  },
  appTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    opacity: 0.95,
  },
  wave: {
    height: 28,
    marginTop: -1,
    overflow: 'hidden',
  },
  waveBump: {
    position: 'absolute',
    left: '-10%',
    top: -40,
    width: '120%',
    height: 60,
    borderBottomLeftRadius: 120,
    borderBottomRightRadius: 120,
  },
  form: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 40,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 16,
 paddingVertical: 0,
  },
  primaryBtn: {
    marginTop: 28,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 17,
    fontWeight: '600',
  },
  footerLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  footerLinkText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
