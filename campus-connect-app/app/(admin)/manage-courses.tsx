import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Modal, Pressable, ScrollView, StyleSheet,
  Text, TextInput, View, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

type Course = { id: number; course_name: string; duration_years: number };

export default function ManageCourses() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Course | null>(null);
  const [name, setName] = useState('');
  const [durationYears, setDurationYears] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Course[]>('/api/academics/courses/');
      setCourses(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load().catch(() => undefined); }, [load]);

  const filtered = courses.filter((c) =>
    !search.trim() ||
    c.course_name.toLowerCase().includes(search.toLowerCase())
  );

  const openEdit = (c: Course) => {
    setEditing(c);
    setName(c.course_name);
    setDurationYears(String(c.duration_years));
  };

  const save = async () => {
    if (!editing) return;
    if (!name.trim() || !durationYears) {
      Alert.alert('Validation', 'All fields required.');
      return;
    }
    setSaving(true);
    try {
      await api.patch(`/api/academics/courses/${editing.id}/`, {
        course_name: name.trim(),
        duration_years: parseInt(durationYears),
      });
      setEditing(null);
      load();
    } catch (e: any) {
      Alert.alert('Error', formatError(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = (c: Course) => {
    Alert.alert('Delete', `Delete "${c.course_name}"? This also removes all its semesters.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/api/academics/courses/${c.id}/`);
            load();
          } catch {
            Alert.alert('Error', 'Could not delete.');
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: 12 }}>
      
      <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
        <View style={[styles.searchBar, { backgroundColor: t.card, borderColor: t.border }]}>
          <Ionicons name="search-outline" size={18} color={t.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by course name…"
            placeholderTextColor={t.textMuted}
            style={{ flex: 1, color: t.text, marginLeft: 8 }}
          />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0, gap: 12, paddingBottom: Math.max(insets.bottom, 20) }}>
          {filtered.length === 0 && (
            <Text style={{ color: t.textMuted, textAlign: 'center', marginTop: 30 }}>
              {search ? 'No results.' : 'No courses yet.'}
            </Text>
          )}
          {filtered.map((c) => (
            <View key={c.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: t.text }]}>{c.course_name}</Text>
                <Text style={{ color: t.textMuted, marginTop: 2 }}>
                  {c.duration_years} yr · {c.duration_years * 2} semesters
                </Text>
              </View>
              <Pressable onPress={() => openEdit(c)} style={styles.iconBtn}>
                <Ionicons name="pencil-outline" size={20} color={t.primary} />
              </Pressable>
              <Pressable onPress={() => remove(c)} style={styles.iconBtn}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Edit Modal */}
      <Modal visible={!!editing} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: t.card }]}>
            <Text style={[styles.sheetTitle, { color: t.text }]}>Edit Course</Text>
            <Text style={[styles.lbl, { color: t.textSecondary }]}>Course Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={[styles.inp, { backgroundColor: t.background, borderColor: t.border, color: t.text }]}
            />
            <Text style={[styles.lbl, { color: t.textSecondary }]}>Duration (years)</Text>
            <TextInput
              value={durationYears}
              onChangeText={setDurationYears}
              keyboardType="numeric"
              style={[styles.inp, { backgroundColor: t.background, borderColor: t.border, color: t.text }]}
            />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
              <Pressable
                onPress={() => setEditing(null)}
                style={[styles.btn, { flex: 1, backgroundColor: t.border }]}
              >
                <Text style={{ color: t.text, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={save}
                disabled={saving}
                style={[styles.btn, { flex: 1, backgroundColor: t.primary, opacity: saving ? 0.7 : 1 }]}
              >
                <Text style={{ color: t.onPrimary, fontWeight: '700' }}>{saving ? 'Saving…' : 'Save'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 46 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  iconBtn: { padding: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, gap: 10 },
  sheetTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  lbl: { fontSize: 13, fontWeight: '600' },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  btn: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
