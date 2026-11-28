import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View, Switch
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

const roles = ['ALL', 'STUDENT', 'FACULTY'] as const;

export default function EditAnnouncement() {
  const { id } = useLocalSearchParams();
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState<(typeof roles)[number]>('ALL');
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchAnnouncement = async () => {
      try {
        const { data } = await api.get(`/api/announcements/admin/${id}/`);
        setTitle(data.title);
        setMessage(data.message);
        setTarget(data.target_role);
        setIsActive(data.is_active);
      } catch (error: any) {
        Alert.alert('Error', formatError(error));
        router.back();
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchAnnouncement();
  }, [id]);

  const save = async () => {
    if (!title.trim() || !message.trim()) {
      Alert.alert('Validation', 'Title and message are required.');
      return;
    }
    setSaving(true);
    try {
      await api.patch(`/api/announcements/admin/${id}/`, {
        title: title.trim(),
        message: message.trim(),
        target_role: target,
        is_active: isActive,
      });
      Alert.alert('Success', 'Announcement updated successfully.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (e: any) {
      Alert.alert('Error', formatError(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = () => {
    Alert.alert('Delete', 'Are you sure you want to delete this announcement?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/api/announcements/admin/${id}/`);
            router.back();
          } catch (e: any) {
            Alert.alert('Error', formatError(e));
          }
        }
      }
    ]);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: t.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={t.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: insets.top }}>
        <View style={styles.section}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={[styles.lbl, { color: t.textSecondary, marginBottom: 0 }]}>Title</Text>
            <Pressable onPress={remove} style={{ padding: 4 }}>
              <Ionicons name="trash-outline" size={22} color={t.danger} />
            </Pressable>
          </View>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Announcement Title"
            placeholderTextColor={t.textMuted}
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text, marginTop: 8 }]}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Message</Text>
          <TextInput
            value={message}
            onChangeText={setMessage}
            multiline
            placeholder="Type your message here..."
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

        <View style={[styles.section, styles.switchRow, { borderColor: t.border }]}>
          <View>
            <Text style={[styles.lbl, { color: t.text, marginBottom: 0 }]}>Is Active?</Text>
            <Text style={{ color: t.textMuted, fontSize: 12 }}>Visible to targeted users</Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: t.border, true: t.primary + '88' }}
            thumbColor={isActive ? t.primary : '#f4f3f4'}
          />
        </View>

        <Pressable
          onPress={save}
          disabled={saving}
          style={[styles.saveBtn, { backgroundColor: t.primary, opacity: saving ? 0.7 : 1 }]}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
            {saving ? 'Saving Changes...' : 'Save Changes'}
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginTop: 8
  },
  saveBtn: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12
  },
});
