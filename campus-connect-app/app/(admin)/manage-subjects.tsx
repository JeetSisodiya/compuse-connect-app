import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Modal, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type Subject = {
  id: number; subject_name: string; course_id: number; course_name: string;
  faculty_id: number; semester_id: number; semester_number: number;
};
type CourseType = { id: number; course_name: string };
type SemesterType = { id: number; semester_number: number; course_id: number };
type FacultyType = { id: number; name: string };

export default function ManageSubjects() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [courses, setCourses] = useState<CourseType[]>([]);
  const [allSemesters, setAllSemesters] = useState<SemesterType[]>([]);
  const [faculties, setFaculties] = useState<FacultyType[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Subject | null>(null);
  const [subjectName, setSubjectName] = useState('');
  const [courseId, setCourseId] = useState<number | null>(null);
  const [semesterId, setSemesterId] = useState<number | null>(null);
  const [facultyId, setFacultyId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredSemesters = allSemesters.filter((s) => s.course_id === courseId);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, cRes, semRes, fRes] = await Promise.all([
        api.get<Subject[]>('/api/academics/subjects/'),
        api.get<CourseType[]>('/api/academics/courses/'),
        api.get<SemesterType[]>('/api/academics/semesters/'),
        api.get<FacultyType[]>('/api/academics/all-faculty/'),
      ]);
      setSubjects(sRes.data);
      setCourses(cRes.data);
      setAllSemesters(semRes.data);
      setFaculties(fRes.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load().catch(() => undefined); }, [load]);

  const openEdit = (s: Subject) => {
    setEditing(s);
    setSubjectName(s.subject_name);
    setCourseId(s.course_id);
    setSemesterId(s.semester_id);
    setFacultyId(s.faculty_id);
  };

  const save = async () => {
    if (!editing || !subjectName.trim() || !courseId || !semesterId || !facultyId) {
      Alert.alert('Validation', 'All fields required.'); return;
    }
    setSaving(true);
    try {
      await api.patch(`/api/academics/subjects/${editing.id}/`, {
        subject_name: subjectName.trim(),
        course: courseId, semester: semesterId, faculty: facultyId,
      });
      setEditing(null);
      load();
    } catch (e: any) {
      const data = e.response?.data;
      let msg = 'Failed to save';
      if (data) {
        if (typeof data === 'string') msg = data;
        else if (data.non_field_errors) msg = data.non_field_errors[0];
        else if (typeof data === 'object') {
          const firstKey = Object.keys(data)[0];
          const firstVal = data[firstKey];
          msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal);
        }
      }
      Alert.alert('Error', msg);
    } finally { setSaving(false); }
  };

  const remove = (s: Subject) => {
    Alert.alert('Delete', `Delete subject "${s.subject_name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try { await api.delete(`/api/academics/subjects/${s.id}/`); load(); }
          catch { Alert.alert('Error', 'Could not delete.'); }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: 12 }}>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0, gap: 12, paddingBottom: Math.max(insets.bottom, 20) }}>
          {subjects.length === 0 && (
            <Text style={{ color: t.textMuted, textAlign: 'center', marginTop: 30 }}>No subjects yet.</Text>
          )}
          {subjects.map((s) => (
            <View key={s.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: t.text }]}>{s.subject_name}</Text>
                <Text style={{ color: t.textMuted, marginTop: 2 }}>
                  {s.course_name} · Sem {s.semester_number}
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

      <Modal visible={!!editing} transparent animationType="slide">
        <View style={styles.overlay}>
          <ScrollView style={[styles.sheet, { backgroundColor: t.card }]}
            contentContainerStyle={{ padding: 24, gap: 10 }}>
            <Text style={[styles.sheetTitle, { color: t.text }]}>Edit Subject</Text>

            <Text style={[styles.lbl, { color: t.textSecondary }]}>Subject Name</Text>
            <TextInput value={subjectName} onChangeText={setSubjectName}
              style={[styles.inp, { backgroundColor: t.background, borderColor: t.border, color: t.text }]} />

            <Text style={[styles.lbl, { color: t.textSecondary }]}>Course</Text>
            <View style={[styles.pickerBox, { backgroundColor: t.background, borderColor: t.border }]}>
              <Picker
                selectedValue={courseId}
                onValueChange={(v) => { setCourseId(v); setSemesterId(null); }}
                style={{ color: t.text }}
                dropdownIconColor={t.text}
              >
                <Picker.Item label="Select Course..." value={null} />
                {courses.map((c) => (
                  <Picker.Item key={c.id} label={c.course_name} value={c.id} />
                ))}
              </Picker>
            </View>

            <Text style={[styles.lbl, { color: t.textSecondary }]}>Semester</Text>
            <View style={[styles.pickerBox, { backgroundColor: t.background, borderColor: t.border }]}>
              <Picker
                selectedValue={semesterId}
                onValueChange={(v) => setSemesterId(v)}
                style={{ color: t.text }}
                dropdownIconColor={t.text}
                enabled={!!courseId}
              >
                <Picker.Item label="Select Semester..." value={null} />
                {filteredSemesters.map((s) => (
                  <Picker.Item key={s.id} label={`Semester ${s.semester_number}`} value={s.id} />
                ))}
              </Picker>
            </View>

            <Text style={[styles.lbl, { color: t.textSecondary }]}>Faculty</Text>
            <View style={[styles.pickerBox, { backgroundColor: t.background, borderColor: t.border }]}>
              <Picker
                selectedValue={facultyId}
                onValueChange={(v) => setFacultyId(v)}
                style={{ color: t.text }}
                dropdownIconColor={t.text}
              >
                <Picker.Item label="Select Faculty..." value={null} />
                {faculties.map((f) => (
                  <Picker.Item key={f.id} label={f.name} value={f.id} />
                ))}
              </Picker>
            </View>

            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
              <Pressable onPress={() => setEditing(null)} style={[styles.btn, { flex: 1, backgroundColor: t.border }]}>
                <Text style={{ color: t.text, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Pressable onPress={save} disabled={saving}
                style={[styles.btn, { flex: 1, backgroundColor: t.primary, opacity: saving ? 0.7 : 1 }]}>
                <Text style={{ color: t.onPrimary, fontWeight: '700' }}>{saving ? 'Saving…' : 'Save'}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  iconBtn: { padding: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { maxHeight: '80%', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  sheetTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  lbl: { fontSize: 13, fontWeight: '600' },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  pickerBox: { borderWidth: 1, borderRadius: 12, overflow: 'hidden', height: 54, justifyContent: 'center' },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  btn: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
