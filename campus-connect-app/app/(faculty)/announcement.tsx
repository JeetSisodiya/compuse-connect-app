import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

const roles = ['ALL', 'STUDENT', 'FACULTY'] as const;

export default function FacultyAnnouncement() {
  const t = useTheme();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState<(typeof roles)[number]>('ALL');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!title.trim() || !message.trim()) {
      Alert.alert('Validation', 'Title and message are required.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/announcements/faculty/create/', {
        title: title.trim(),
        message: message.trim(),
        target_role: target,
      });
      Alert.alert('Posted', 'Announcement created.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Error', 'Could not create announcement.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.background }} contentContainerStyle={{ padding: 20 }}>
      <Text style={[styles.lbl, { color: t.textSecondary }]}>Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
      />
      <Text style={[styles.lbl, { color: t.textSecondary, marginTop: 16 }]}>Message</Text>
      <TextInput
        value={message}
        onChangeText={setMessage}
        multiline
        style={[
          styles.area,
          { backgroundColor: t.card, borderColor: t.border, color: t.text },
        ]}
      />
      <Text style={[styles.lbl, { color: t.textSecondary, marginTop: 16 }]}>Audience</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {roles.map((r) => (
          <Pressable
            key={r}
            onPress={() => setTarget(r)}
            style={[
              styles.chip,
              {
                backgroundColor: target === r ? t.primary : t.card,
                borderColor: t.border,
              },
            ]}
          >
            <Text style={{ color: target === r ? t.onPrimary : t.text, fontWeight: '600' }}>
              {r}
            </Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        onPress={submit}
        disabled={loading}
        style={[styles.btn, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
      >
        <Text style={{ color: t.onPrimary, fontWeight: '700' }}>
          {loading ? 'Posting…' : 'Publish'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  area: { borderWidth: 1, borderRadius: 12, minHeight: 140, padding: 12, textAlignVertical: 'top' },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  btn: { marginTop: 28, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
