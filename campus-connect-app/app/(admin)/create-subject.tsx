import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

type CourseType = { id: number; course_name: string };
type SemesterType = { id: number; semester_number: number; course_id: number; course_name: string };
type FacultyType = { id: number; name: string };

export default function CreateSubject() {
  const t = useTheme();
  const router = useRouter();
  const [courses, setCourses] = useState<CourseType[]>([]);
  const [allSemesters, setAllSemesters] = useState<SemesterType[]>([]);
  const [faculties, setFaculties] = useState<FacultyType[]>([]);

  const [subjectName, setSubjectName] = useState('');
  const [courseId, setCourseId] = useState<number | null>(null);
  const [semesterId, setSemesterId] = useState<number | null>(null);
  const [facultyId, setFacultyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Semesters filtered for selected course
  const filteredSemesters = allSemesters.filter((s) => s.course_id === courseId);

  const loadData = useCallback(async () => {
    try {
      const [cRes, sRes, fRes] = await Promise.all([
        api.get<CourseType[]>('/api/academics/courses/'),
        api.get<SemesterType[]>('/api/academics/semesters/'),
        api.get<FacultyType[]>('/api/academics/all-faculty/'),
      ]);
      setCourses(cRes.data);
      setAllSemesters(sRes.data);
      setFaculties(fRes.data);

      if (cRes.data.length > 0) {
        const firstCourseId = cRes.data[0].id;
        setCourseId(firstCourseId);
        const firstSem = sRes.data.find((s) => s.course_id === firstCourseId);
        if (firstSem) setSemesterId(firstSem.id);
      }
      if (fRes.data.length > 0) setFacultyId(fRes.data[0].id);
    } catch {
      Alert.alert('Error', 'Could not load prerequisite data.');
    }
  }, []);

  useEffect(() => {
    loadData().catch(() => undefined);
  }, [loadData]);

  // When course changes, reset semester selection to first available for that course
  const handleCourseChange = (id: number) => {
    setCourseId(id);
    setSemesterId(null);
    const firstSem = allSemesters.find((s) => s.course_id === id);
    if (firstSem) setSemesterId(firstSem.id);
  };

  const submit = async () => {
    if (!subjectName.trim()) {
      Alert.alert('Validation', 'Subject name is required.');
      return;
    }
    if (!courseId || !semesterId || !facultyId) {
      Alert.alert('Validation', 'Select course, semester, and faculty.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/academics/subjects/', {
        subject_name: subjectName.trim(),
        course: courseId,
        semester: semesterId,
        faculty: facultyId,
      });
      Alert.alert('Created', 'Subject created successfully.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', formatError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.background }} contentContainerStyle={{ padding: 20 }}>
      <View style={{ marginBottom: 14 }}>
        <Text style={[styles.lbl, { color: t.textSecondary }]}>Subject Name</Text>
        <TextInput
          value={subjectName}
          onChangeText={setSubjectName}
          placeholder="e.g. Data Structures"
          placeholderTextColor={t.textMuted}
          style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
        />
      </View>

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Course</Text>
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border }]}>
        <Picker
          selectedValue={courseId}
          onValueChange={(itemValue) => handleCourseChange(itemValue as number)}
          style={{ color: t.text }}
          dropdownIconColor={t.text}
        >
          {courses.map((c) => (
            <Picker.Item key={c.id} label={c.course_name} value={c.id} />
          ))}
        </Picker>
      </View>

      <Text style={[styles.lbl, { color: t.textSecondary }]}>
        Semester {courseId ? `(${filteredSemesters.length} available)` : ''}
      </Text>
      {filteredSemesters.length === 0 ? (
        <Text style={{ color: t.textMuted, marginBottom: 14 }}>No semesters found for this course.</Text>
      ) : (
        <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border }]}>
          <Picker
            selectedValue={semesterId}
            onValueChange={(itemValue) => setSemesterId(itemValue)}
            style={{ color: t.text }}
            dropdownIconColor={t.text}
          >
            {filteredSemesters.map((s) => (
              <Picker.Item key={s.id} label={`Sem ${s.semester_number}`} value={s.id} />
            ))}
          </Picker>
        </View>
      )}

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Assigned Faculty</Text>
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border, marginBottom: 24 }]}>
        <Picker
          selectedValue={facultyId}
          onValueChange={(itemValue) => setFacultyId(itemValue)}
          style={{ color: t.text }}
          dropdownIconColor={t.text}
        >
          {faculties.map((f) => (
            <Picker.Item key={f.id} label={f.name} value={f.id} />
          ))}
        </Picker>
      </View>

      <Pressable
        onPress={submit}
        disabled={loading}
        style={[styles.btn, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
      >
        <Text style={{ color: t.onPrimary, fontWeight: '700' }}>
          {loading ? 'Creating…' : 'Create Subject'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  pickerContainer: { borderWidth: 1, borderRadius: 12, marginBottom: 14, overflow: 'hidden' },
  btn: { height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
