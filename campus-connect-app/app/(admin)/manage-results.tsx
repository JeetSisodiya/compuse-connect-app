import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View, 
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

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

type Subject = { id: number; subject_name: string; course_id: number; course_name: string };
type Semester = { id: number; semester_number: number; course_id: number; course_name: string };

export default function ManageResults() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [records, setRecords] = useState<ResultRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchRoll, setSearchRoll] = useState('');
  const [courses, setCourses] = useState<{ id: number; course_name: string }[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);

  const loadMetadata = useCallback(async () => {
    try {
      const { data } = await api.get('/api/academics/courses/');
      setCourses(data);
    } catch (e) {
      console.error('Failed to load courses', e);
    }
  }, []);

  useEffect(() => {
    loadMetadata().catch(() => undefined);
  }, [loadMetadata]);

  const students = useMemo(() => {
    const groups: Record<string, { name: string; roll: string; count: number; course: string; sem: number }> = {};
    records.forEach(r => {
      const key = r.student_roll;
      if (!groups[key]) {
        groups[key] = { name: r.student_name, roll: r.student_roll, count: 0, course: r.course_name, sem: r.semester_number };
      }
      groups[key].count++;
    });
    return Object.values(groups).sort((a, b) => a.name.localeCompare(b.name));
  }, [records]);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (searchRoll) params.roll_no = searchRoll;
      if (selectedCourse) params.course_id = selectedCourse;
      if (selectedSemester) params.semester_number = selectedSemester;
      
      const { data } = await api.get<ResultRecord[]>('/api/results/admin/list/', { params });
      setRecords(data);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load results.');
    } finally { setLoading(false); }
  }, [searchRoll, selectedCourse, selectedSemester]);

  useEffect(() => {
    loadRecords().catch(() => undefined);
  }, [loadRecords]);

  const clearFilters = () => {
    setSearchRoll('');
    setSelectedCourse(null);
    setSelectedSemester(null);
  };


  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: insets.top + -15 }}>
      <View style={{ paddingHorizontal: 20, marginBottom: 12, marginTop: 10 }}>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: t.textMuted, fontSize: 13, fontWeight: '600' }}>SEARCH STUDENT</Text>
          <Pressable onPress={clearFilters}>
            <Text style={{ color: t.primary, fontWeight: '600' }}>Reset</Text>
          </Pressable>
        </View>
        <View style={[styles.searchBar, { backgroundColor: t.card, borderColor: t.border, marginTop: 10 }]}>
          <Ionicons name="search-outline" size={18} color={t.textMuted} />
          <TextInput
            value={searchRoll}
            onChangeText={setSearchRoll}
            placeholder="Search Roll No…"
            placeholderTextColor={t.textMuted}
            style={{ flex: 1, color: t.text, marginLeft: 8 }}
          />
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <View style={[styles.pickerContainer, { flex: 1.5, backgroundColor: t.card, borderColor: t.border }]}>
            <Picker
              selectedValue={selectedCourse}
              onValueChange={(val) => setSelectedCourse(val)}
              style={{ color: t.text }}
              dropdownIconColor={t.text}
            >
              <Picker.Item label="All Courses" value={null} />
              {courses.map(c => (
                <Picker.Item key={c.id} label={c.course_name} value={c.id} />
              ))}
            </Picker>
          </View>

          <View style={[styles.pickerContainer, { flex: 1, backgroundColor: t.card, borderColor: t.border }]}>
            <Picker
              selectedValue={selectedSemester}
              onValueChange={(val) => setSelectedSemester(val)}
              style={{ color: t.text }}
              dropdownIconColor={t.text}
            >
              <Picker.Item label="All Sem" value={null} />
              {Array.from({length: 8}, (_, i) => i + 1).map(num => (
                <Picker.Item key={num} label={`Sem ${num}`} value={num} />
              ))}
            </Picker>
          </View>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0, gap: 12, paddingBottom: Math.max(insets.bottom, 20) }}>
          {students.length === 0 ? (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Ionicons name="people-outline" size={48} color={t.textMuted} />
              <Text style={{ color: t.textMuted, marginTop: 12 }}>No students found.</Text>
            </View>
          ) : (
            students.map((s) => (
              <Pressable
                key={s.roll}
                onPress={() => router.push({
                  pathname: '/(admin)/student-results',
                  params: { rollNo: s.roll, studentName: s.name }
                })}
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.8 : 1, flexDirection: 'row', alignItems: 'center' }
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { color: t.text }]}>{s.name}</Text>
                  <Text style={{ color: t.textMuted, fontSize: 13, marginTop: 2 }}>{s.roll}</Text>
                  <Text style={{ color: t.textSecondary, fontSize: 12, marginTop: 2 }}>
                    {s.course} · {s.count} Subjects
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={t.textMuted} />
              </Pressable>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 22, fontWeight: '700' },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 46 },
  pickerContainer: { borderWidth: 1, borderRadius: 12, height: 46, justifyContent: 'center', overflow: 'hidden' },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1, gap: 12 },
  title: { fontSize: 16, fontWeight: '600' },
  gradeBadge: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  iconBtn: { padding: 6 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 10 },
  sheetTitle: { fontSize: 18, fontWeight: '700' },
  lbl: { fontSize: 13, fontWeight: '600' },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  btn: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
