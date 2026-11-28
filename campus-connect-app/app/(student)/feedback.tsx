import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

export default function StudentFeedback() {
  const t = useTheme();
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!message.trim()) {
      Alert.alert('Validation', 'Please enter your feedback.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/feedback/student/submit/', { message: message.trim() });
      Alert.alert('Success', 'Thank you for your feedback!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Error', 'Could not submit feedback.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: t.background }}
    >
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 40 }}>
        <View style={styles.iconContainer}>
          <View style={[styles.circle, { backgroundColor: t.primary + '15' }]}>
            <Ionicons name="chatbox-ellipses-outline" size={40} color={t.primary} />
          </View>
        </View>

        <Text style={[styles.title, { color: t.text }]}>Share your Feedback</Text>
        <Text style={[styles.subtitle, { color: t.textMuted }]}>
          Your feedback helps us improve the campus experience for everyone.
        </Text>

        <View style={[styles.areaContainer, { backgroundColor: t.card, borderColor: t.border }]}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Type your feedback here..."
            placeholderTextColor={t.textMuted}
            multiline
            numberOfLines={6}
            style={[styles.area, { color: t.text }]}
            textAlignVertical="top"
          />
        </View>

        <Pressable
          onPress={submit}
          disabled={loading}
          style={[styles.btn, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
        >
          <Text style={{ color: t.onPrimary, fontWeight: '700', fontSize: 16 }}>
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  iconContainer: { alignItems: 'center', marginBottom: 24 },
  circle: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: 'center', marginBottom: 32, paddingHorizontal: 20 },
  areaContainer: { borderWidth: 1, borderRadius: 20, padding: 16, minHeight: 180 },
  area: { fontSize: 16, lineHeight: 24 },
  btn: {
    marginTop: 32,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});
