import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type StudentItem = {
  id: number; name: string; username: string; email: string;
  roll_no: string; course_id: number; course_name: string;
  current_semester: number | null;
  gender: string; contact_number: string | null; date_of_birth: string | null;
  blood_group: string | null; address: string | null;
};

export default function ManageStudents() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<StudentItem[]>('/api/academics/students/');
      setStudents(data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load().catch(() => undefined); }, [load]);

  const filtered = students.filter((s) =>
    !search.trim() ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_no.toLowerCase().includes(search.toLowerCase()) ||
    s.username.toLowerCase().includes(search.toLowerCase()),
  );

  const openEdit = (s: StudentItem) => {
    router.push({
      pathname: '/(admin)/edit-student',
      params: { id: s.id }
    });
  };

  const remove = (s: StudentItem) => {
    Alert.alert('Delete', `Remove student "${s.name}" (@${s.username})? This action is permanent.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try { await api.delete(`/api/academics/students/${s.id}/`); load(); }
          catch { Alert.alert('Error', 'Could not delete.'); }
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
            placeholder="Search by name or roll no…"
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
              {search ? 'No results.' : 'No students yet.'}
            </Text>
          )}
          {filtered.map((s) => (
            <View key={s.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={[styles.avatar, { backgroundColor: t.primary + '22' }]}>
                <Text style={{ color: t.primary, fontWeight: '700', fontSize: 16 }}>
                  {s.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: t.text }]}>{s.name}</Text>
                <Text style={{ color: t.textMuted, marginTop: 1 }}>
                  {s.roll_no} · {s.course_name}
                  {s.current_semester ? ` · Sem ${s.current_semester}` : ''}
                </Text>
              </View>
              <Pressable onPress={() => openEdit(s)} style={styles.iconBtn}>
                <Ionicons name="pencil-outline" size={20} color={t.primary} />
              </Pressable>
              <Pressable onPress={() => remove(s)} style={styles.iconBtn}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 24, fontWeight: '800', marginBottom: 12 },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 46 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 14, borderWidth: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  iconBtn: { padding: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, gap: 10 },
  sheetTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  lbl: { fontSize: 13, fontWeight: '600' },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  btn: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
