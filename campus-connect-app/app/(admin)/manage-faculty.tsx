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

type FacultyItem = {
  id: number; name: string; username: string; email: string;
  department_id: number | null; department_name: string | null;
  designation: string | null; contact_number: string | null;
  joining_date: string | null; address: string | null;
};
type Department = { id: number; name: string };

export default function ManageFaculty() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [faculty, setFaculty] = useState<FacultyItem[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [fRes, dRes] = await Promise.all([
        api.get<FacultyItem[]>('/api/academics/all-faculty/'),
        api.get<Department[]>('/api/academics/departments/'),
      ]);
      setFaculty(fRes.data);
      setDepartments(dRes.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load().catch(() => undefined); }, [load]);

  const filtered = faculty.filter((f) =>
    !search.trim() ||
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.username.toLowerCase().includes(search.toLowerCase()) ||
    (f.department_name && f.department_name.toLowerCase().includes(search.toLowerCase()))
  );

  const openEdit = (f: FacultyItem) => {
    router.push({
      pathname: '/(admin)/edit-faculty',
      params: { id: f.id }
    });
  };

  const remove = (f: FacultyItem) => {
    Alert.alert('Delete', `Remove faculty "${f.name}"? Their account will be deleted.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try { await api.delete(`/api/academics/faculty/${f.id}/`); load(); }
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
            placeholder="Search by name or department…"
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
              {search ? 'No results.' : 'No faculty yet.'}
            </Text>
          )}
          {filtered.map((f) => (
            <View key={f.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={[styles.avatar, { backgroundColor: t.primary + '22' }]}>
                <Text style={{ color: t.primary, fontWeight: '700', fontSize: 16 }}>
                  {f.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: t.text }]}>{f.name}</Text>
                <Text style={{ color: t.textMuted, marginTop: 1 }}>
                  {f.department_name ?? 'No dept'} · @{f.username}
                </Text>
              </View>
              <Pressable onPress={() => openEdit(f)} style={styles.iconBtn}>
                <Ionicons name="pencil-outline" size={20} color={t.primary} />
              </Pressable>
              <Pressable onPress={() => remove(f)} style={styles.iconBtn}>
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
  header: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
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
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  btn: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
