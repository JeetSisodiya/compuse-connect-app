import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Modal, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

type Department = { id: number; name: string };

export default function ManageDepartments() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Department | null>(null);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Department[]>('/api/academics/departments/');
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load().catch(() => undefined); }, [load]);

  const filtered = items.filter((d) =>
    !search.trim() ||
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const openEdit = (d: Department) => { setEditing(d); setName(d.name); };

  const save = async () => {
    if (!editing || !name.trim()) { Alert.alert('Validation', 'Name required.'); return; }
    setSaving(true);
    try {
      await api.patch(`/api/academics/departments/${editing.id}/`, { name: name.trim() });
      setEditing(null);
      load();
    } catch (e: any) {
      Alert.alert('Error', formatError(e));
    } finally { setSaving(false); }
  };

  const remove = (d: Department) => {
    Alert.alert('Delete', `Delete department "${d.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try { await api.delete(`/api/academics/departments/${d.id}/`); load(); }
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
            placeholder="Search by department name…"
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
              {search ? 'No results.' : 'No departments yet.'}
            </Text>
          )}
          {filtered.map((d) => (
            <View key={d.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
              <Text style={[styles.title, { color: t.text, flex: 1 }]}>{d.name}</Text>
              <Pressable onPress={() => openEdit(d)} style={styles.iconBtn}>
                <Ionicons name="pencil-outline" size={20} color={t.primary} />
              </Pressable>
              <Pressable onPress={() => remove(d)} style={styles.iconBtn}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}

      <Modal visible={!!editing} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: t.card }]}>
            <Text style={[styles.sheetTitle, { color: t.text }]}>Edit Department</Text>
            <Text style={[styles.lbl, { color: t.textSecondary }]}>Name</Text>
            <TextInput value={name} onChangeText={setName}
              style={[styles.inp, { backgroundColor: t.background, borderColor: t.border, color: t.text }]} />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
              <Pressable onPress={() => setEditing(null)} style={[styles.btn, { flex: 1, backgroundColor: t.border }]}>
                <Text style={{ color: t.text, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Pressable onPress={save} disabled={saving}
                style={[styles.btn, { flex: 1, backgroundColor: t.primary, opacity: saving ? 0.7 : 1 }]}>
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
