import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type Sub = { id: number; subject_name: string; semester_id: number; semester_number: number };
type StudentRow = { id: number; name: string; roll_no: string };

export default function UploadResults() {
  const t = useTheme();
  const router = useRouter();
  const [subjects, setSubjects] = useState<Sub[]>([]);
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [roster, setRoster] = useState<StudentRow[]>([]);
  const [marks, setMarks] = useState<Record<number, string>>({});
  const [maxMarks, setMaxMarks] = useState('100');
  const [loading, setLoading] = useState(false);

  // Auto-derive grade from marks (mirrors backend logic)
  const getGrade = (marksStr: string): string => {
    const n = Number(marksStr);
    const max = Number(maxMarks) || 100;
    if (!marksStr || Number.isNaN(n) || max <= 0) return '';
    
    const pct = (n / max) * 100;
    if (pct >= 90) return 'A';
    if (pct >= 80) return 'B';
    if (pct >= 70) return 'C';
    if (pct >= 60) return 'D';
    if (pct >= 50) return 'E';
    if (pct >= 40) return 'E-';
    return 'F';
  };

  const gradeColor = (grade: string) => {
    if (grade === 'A') return '#22c55e';
    if (grade === 'B') return '#3b82f6';
    if (grade === 'C') return '#f59e0b';
    if (grade === 'D') return '#f97316';
    if (grade === 'E' || grade === 'E-') return '#ef4444';
    if (grade === 'F') return '#7f1d1d';
    return '#6b7280';
  };

  const loadSubjects = useCallback(async () => {
    const { data } = await api.get<Sub[]>('/api/academics/faculty/subjects/');
    setSubjects(data);
    if (data.length) setSubjectId(data[0].id);
  }, []);

  useEffect(() => {
    loadSubjects().catch(() => undefined);
  }, [loadSubjects]);

  // Derive the semester automatically from the selected subject
  const selectedSubject = useMemo(() => subjects.find((s) => s.id === subjectId), [subjects, subjectId]);

  const loadRoster = useCallback(async () => {
    if (!subjectId) return;
    const { data } = await api.get<StudentRow[]>(
      `/api/academics/faculty/roster/?subject_id=${subjectId}`,
    );
    setRoster(data);
    setMarks({});
  }, [subjectId]);

  useEffect(() => {
    loadRoster().catch(() => undefined);
  }, [loadRoster]);

  const submit = async () => {
    if (!selectedSubject) {
      Alert.alert('Validation', 'Pick a subject.');
      return;
    }
    const payloads = roster
      .map((r) => {
        const m = marks[r.id]?.trim();
        if (!m) return null;
        const num = Number(m);
        const max = Number(maxMarks) || 100;
        if (Number.isNaN(num) || num < 0 || num > max) return null;
        return {
          student: r.id,
          subject: selectedSubject.id,
          semester: selectedSubject.semester_id,
          marks: num,
          max_marks: Number(maxMarks) || 100,
        };
      })
      .filter(Boolean) as {
      student: number;
      subject: number;
      semester: number;
      marks: number;
    }[];

    if (!payloads.length) {
      Alert.alert('Validation', `Enter valid marks (0-${maxMarks || 100}) for at least one student.`);
      return;
    }

    setLoading(true);
    try {
      for (const p of payloads) {
        await api.post('/api/results/faculty/upload/', p);
      }
      Alert.alert('Success', 'Results uploaded.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Error', 'One or more rows failed to upload.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.background }} contentContainerStyle={{ padding: 20 }}>
      <View style={{ marginBottom: 12 }}>
        {selectedSubject && (
           <View style={[styles.semesterBadge, { backgroundColor: t.pillStudent, borderColor: t.border, marginBottom: 8 }]}>
             <Text style={{ color: t.primary, fontWeight: '700', fontSize: 12 }}>
               📘 Sem {selectedSubject.semester_number}
             </Text>
           </View>
        )}
        <Text style={[styles.lbl, { color: t.textSecondary, marginBottom: 0 }]}>Select Subject</Text>
      </View>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {subjects.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => setSubjectId(s.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: subjectId === s.id ? t.primary : t.card,
                  borderColor: subjectId === s.id ? t.primary : t.border,
                },
              ]}
            >
              <Text style={{ color: subjectId === s.id ? t.onPrimary : t.text, fontWeight: '600' }}>{s.subject_name}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Maximum Marks</Text>
          <View style={[styles.card, { flexDirection: 'row', alignItems: 'center', paddingVertical: 0, paddingHorizontal: 12, height: 48, marginBottom: 0 }]}>
            <Ionicons name="trophy-outline" size={18} color={t.primary} style={{ marginRight: 8 }} />
            <TextInput
              placeholder="Enter Max Marks"
              placeholderTextColor={t.textMuted}
              keyboardType="number-pad"
              value={maxMarks}
              onChangeText={setMaxMarks}
              style={{ flex: 1, color: t.text, fontWeight: '700', fontSize: 15 }}
            />
          </View>
        </View>
      </View>

      {roster.map((r) => (
        <View
          key={r.id}
          style={[styles.row, { backgroundColor: t.card, borderColor: t.border }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.text, fontWeight: '600' }}>{r.name}</Text>
            <Text style={{ color: t.textMuted, fontSize: 12 }}>{r.roll_no}</Text>
          </View>
          <TextInput
            placeholder="Marks"
            placeholderTextColor={t.textMuted}
            keyboardType="number-pad"
            value={marks[r.id] ?? ''}
            onChangeText={(v) => setMarks((m) => ({ ...m, [r.id]: v }))}
            style={[
              styles.inpSm,
              { borderColor: t.border, color: t.text, backgroundColor: t.background },
            ]}
          />
          {/* Auto-computed grade badge */}
          {getGrade(marks[r.id] ?? '') !== '' && (
            <View
              style={[
                styles.gradeBadge,
                { backgroundColor: gradeColor(getGrade(marks[r.id] ?? '')) },
              ]}
            >
              <Text style={{ color: t.onPrimary, fontWeight: '800', fontSize: 13 }}>
                {getGrade(marks[r.id] ?? '')}
              </Text>
            </View>
          )}
        </View>
      ))}

      <Pressable
        onPress={submit}
        disabled={loading}
        style={[styles.submit, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
      >
        <Text style={{ color: t.onPrimary, fontWeight: '700' }}>
          {loading ? 'Uploading…' : 'Submit results'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1 },
  semesterBadge: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginBottom: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  inpSm: { width: 72, borderWidth: 1, borderRadius: 8, padding: 8, textAlign: 'center' },
  gradeBadge: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  submit: { marginTop: 20, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
