import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

const roles = ['ALL', 'STUDENT', 'FACULTY'] as const;

export default function CreateAnnouncement() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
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
      await api.post('/api/announcements/admin/list/', {
        title: title.trim(),
        message: message.trim(),
        target_role: target,
      });
      Alert.alert('Success', 'Announcement published.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', formatError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background, }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="What is this about?"
            placeholderTextColor={t.textMuted}
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Message</Text>
          <TextInput
            value={message}
            onChangeText={setMessage}
            multiline
            placeholder="Write your announcement details..."
            placeholderTextColor={t.textMuted}
            style={[
              styles.area,
              { backgroundColor: t.card, borderColor: t.border, color: t.text },
            ]}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Audience</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {roles.map((r) => (
              <Pressable
                key={r}
                onPress={() => setTarget(r)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: target === r ? t.primary : t.card,
                    borderColor: target === r ? t.primary : t.border,
                  },
                ]}
              >
                <Text style={{ color: target === r ? '#fff' : t.text, fontWeight: '600' }}>
                  {r}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          onPress={submit}
          disabled={loading}
          style={[styles.btn, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
            {loading ? 'Publishing...' : 'Publish Announcement'}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16 },
  area: { borderWidth: 1, borderRadius: 12, minHeight: 160, padding: 14, textAlignVertical: 'top', fontSize: 16 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  btn: { height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
});
