import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Modal, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View, 
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

type ResultRecord = {
  id: number;
  student: number;
  student_name: string;
  student_roll: string;
  subject: number;
  subject_name: string;
  course_name: string;
  semester: number;
  semester_number: number;
  marks: number;
  max_marks: number;
  grade: string;
};

export default function StudentResults() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { rollNo, studentName } = useLocalSearchParams<{ rollNo: string; studentName: string }>();
  
  const [records, setRecords] = useState<ResultRecord[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Editing state
  const [editing, setEditing] = useState<ResultRecord | null>(null);
  const [marks, setMarks] = useState('');
  const [maxMarks, setMaxMarks] = useState('');
  const [saving, setSaving] = useState(false);

  const loadRecords = useCallback(async () => {
    if (!rollNo) return;
    setLoading(true);
    try {
      const { data } = await api.get<ResultRecord[]>('/api/results/admin/list/', { 
        params: { roll_no: rollNo } 
      });
      setRecords(data);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load results.');
    } finally { setLoading(false); }
  }, [rollNo]);

  useEffect(() => {
    loadRecords().catch(() => undefined);
  }, [loadRecords]);

  const openEdit = (record: ResultRecord) => {
    setEditing(record);
    setMarks(String(record.marks));
    setMaxMarks(String(record.max_marks));
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await api.patch(`/api/results/admin/${editing.id}/`, {
        marks: parseInt(marks),
        max_marks: parseInt(maxMarks),
      });
      setEditing(null);
      loadRecords();
    } catch (e) {
      Alert.alert('Error', formatError(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = (record: ResultRecord) => {
    Alert.alert('Delete', `Remove result for ${record.subject_name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/api/results/admin/${record.id}/`);
            setRecords(prev => prev.filter(r => r.id !== record.id));
          } catch {
            Alert.alert('Error', 'Could not delete.');
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: insets.top + -15 }}>
      <Stack.Screen options={{ title: rollNo ? `${studentName} (${rollNo})` : (studentName || 'Marksheet') }} />

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0, gap: 12, paddingBottom: Math.max(insets.bottom, 20) }}>
          
          {records.length === 0 ? (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Ionicons name="document-text-outline" size={48} color={t.textMuted} />
              <Text style={{ color: t.textMuted, marginTop: 12 }}>No records found for this student.</Text>
            </View>
          ) : (
            records.map((r) => (
              <View key={r.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { color: t.text }]}>{r.subject_name}</Text>
                  <Text style={{ color: t.textMuted, fontSize: 12, marginTop: 2 }}>
                    {r.course_name} · Sem {r.semester_number}
                  </Text>
                </View>
                
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <View style={[styles.gradeBadge, { backgroundColor: t.primary + '22' }]}>
                    <Text style={{ color: t.primary, fontWeight: '800', fontSize: 14 }}>{r.grade}</Text>
                  </View>
                  <Text style={{ color: t.textMuted, fontSize: 11 }}>{r.marks}/{r.max_marks}</Text>
                  
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    <Pressable onPress={() => openEdit(r)} style={styles.iconBtn}>
                      <Ionicons name="pencil-outline" size={18} color={t.primary} />
                    </Pressable>
                    <Pressable onPress={() => remove(r)} style={styles.iconBtn}>
                      <Ionicons name="trash-outline" size={18} color="#ef4444" />
                    </Pressable>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* Edit Modal */}
      <Modal visible={!!editing} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: t.card }]}>
            <Text style={[styles.sheetTitle, { color: t.text }]}>Edit Result</Text>
            <Text style={{ color: t.textMuted, marginBottom: 12 }}>
              {editing?.subject_name}
            </Text>
            
            <Text style={[styles.lbl, { color: t.textSecondary }]}>Marks Obtained</Text>
            <TextInput
              value={marks}
              onChangeText={setMarks}
              keyboardType="numeric"
              style={[styles.inp, { backgroundColor: t.background, borderColor: t.border, color: t.text }]}
            />
            
            <Text style={[styles.lbl, { color: t.textSecondary }]}>Max Marks</Text>
            <TextInput
              value={maxMarks}
              onChangeText={setMaxMarks}
              keyboardType="numeric"
              style={[styles.inp, { backgroundColor: t.background, borderColor: t.border, color: t.text }]}
            />

            <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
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
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1, gap: 12 },
  title: { fontSize: 15, fontWeight: '600' },
  gradeBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  iconBtn: { padding: 6 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 10 },
  sheetTitle: { fontSize: 18, fontWeight: '700' },
  lbl: { fontSize: 13, fontWeight: '600' },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  btn: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
