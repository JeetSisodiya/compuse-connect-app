import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';
import { toLocalIsoDate } from '@/lib/dates';

type SubjectOpt = {
  id: number;
  subject_name: string;
  semester_id: number;
  semester_number: number;
};

type RosterRow = { id: number; name: string; roll_no: string };

type FilterTab = 'all' | 'present' | 'absent';

export default function FacultyMarkAttendance() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [subjects, setSubjects] = useState<SubjectOpt[]>([]);
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [viewState, setViewState] = useState<'list' | 'mark'>('list');
  const [roster, setRoster] = useState<RosterRow[]>([]);
  const [statusMap, setStatusMap] = useState<Record<number, boolean>>({});
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dateObj, setDateObj] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [lectureSession, setLectureSession] = useState(1);
  const [showSessionPicker, setShowSessionPicker] = useState(false);
  const [completedSessions, setCompletedSessions] = useState<number[]>([]);

  const dateStr = toLocalIsoDate(dateObj);

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId),
    [subjects, subjectId],
  );

  const loadSubjects = useCallback(async () => {
    const { data } = await api.get<SubjectOpt[]>('/api/academics/faculty/subjects/');
    setSubjects(data);
  }, []);

  const loadRoster = useCallback(async () => {
    if (!subjectId) return;
    const { data: students } = await api.get<RosterRow[]>(
      `/api/academics/faculty/roster/?subject_id=${subjectId}`,
    );
    setRoster(students);

    try {
      const { data: existingData } = await api.get<Record<string, boolean>>(
        `/api/attendance/faculty/view-by-date/?subject_id=${subjectId}&date=${dateStr}&lecture_session=${lectureSession}`,
      );
      const init: Record<number, boolean> = {};
      students.forEach((r) => {
        init[r.id] = existingData[r.id] ?? true;
      });
      setStatusMap(init);
    } catch {
      const init: Record<number, boolean> = {};
      students.forEach((r) => {
        init[r.id] = true;
      });
      setStatusMap(init);
    }
  }, [subjectId, dateStr, lectureSession]);

  const loadCompletedSessions = useCallback(async () => {
    if (!subjectId) return;
    try {
      const { data } = await api.get<number[]>(
        `/api/attendance/faculty/completed-sessions/?subject_id=${subjectId}&date=${dateStr}`,
      );
      setCompletedSessions(data);
    } catch {
      setCompletedSessions([]);
    }
  }, [subjectId, dateStr]);

  // Auto-select first available session when completedSessions updates
  useEffect(() => {
    const available = [1, 2, 3, 4, 5].filter(s => !completedSessions.includes(s));
    if (completedSessions.includes(lectureSession) && available.length > 0) {
      setLectureSession(available[0]);
    }
  }, [completedSessions]);

  const load = useCallback(async () => {
    await loadSubjects();
  }, [loadSubjects]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  useEffect(() => {
    if (subjectId) {
      loadRoster().catch(() => undefined);
      loadCompletedSessions().catch(() => undefined);
    }
  }, [subjectId, loadRoster, loadCompletedSessions, dateStr, lectureSession]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
      await loadRoster();
    } finally {
      setRefreshing(false);
    }
  };

  const filtered = roster.filter((r) => {
    const q = search.trim().toLowerCase();
    if (q && !r.name.toLowerCase().includes(q) && !r.roll_no.toLowerCase().includes(q)) {
      return false;
    }
    const st = statusMap[r.id];
    if (filter === 'present') return st === true;
    if (filter === 'absent') return st === false;
    return true;
  });

  const pCount = roster.filter((r) => statusMap[r.id]).length;
  const aCount = roster.length - pCount;

  const markAll = (present: boolean) => {
    const next = { ...statusMap };
    roster.forEach((r) => {
      next[r.id] = present;
    });
    setStatusMap(next);
  };

  const submit = async () => {
    if (!selectedSubject) {
      Alert.alert('Validation', 'Select a subject.');
      return;
    }
    setSubmitting(true);
    try {
      const records = roster.map((r) => ({
        student: r.id,
        status: statusMap[r.id] ?? false,
      }));

      await api.post('/api/attendance/faculty/mark-attendance/', {
        common: {
          subject: selectedSubject.id,
          semester: selectedSubject.semester_id,
          date: dateStr,
          lecture_session: lectureSession,
        },
        records: records,
      });

      const absentStudents = roster
        .filter((r) => !statusMap[r.id])
        .map((r) => r.name);

      router.push({
        pathname: '/(faculty)/attendance-success',
        params: {
          subjectName: selectedSubject.subject_name,
          semester: `Sem ${selectedSubject.semester_number}`,
          date: dateStr,
          total: roster.length,
          present: pCount,
          absent: aCount,
          absentNames: JSON.stringify(absentStudents),
        },
      });
      loadCompletedSessions();
    } catch (e: any) {
      console.error(e);
      Alert.alert('Error', formatError(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: Math.max(insets.top, 16) + 12 }}>
      {viewState === 'list' ? (
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.text, paddingHorizontal: 20, marginBottom: 28 }]}>
            Select Subject
          </Text>
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {subjects.length === 0 ? (
              <Text style={{ color: t.textMuted }}>No subjects assigned to you.</Text>
            ) : (
              subjects.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => {
                    setSubjectId(s.id);
                    setViewState('mark');
                  }}
                  style={({ pressed }) => [
                    styles.subjectCard,
                    {
                      backgroundColor: t.card,
                      borderColor: t.border,
                      opacity: pressed ? 0.9 : 1,
                    },
                  ]}
                >
                  <View style={[styles.subjectIcon, { backgroundColor: t.primary + '22' }]}>
                    <Ionicons name="book" size={24} color={t.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.subjectName, { color: t.text }]}>{s.subject_name}</Text>
                    <Text style={{ color: t.textMuted, marginTop: 4 }}>Tap to mark attendance</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={t.textMuted} />
                </Pressable>
              ))
            )}
          </ScrollView>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <View style={[styles.headerRow, { paddingHorizontal: 20 }]}>
            <Pressable onPress={() => setViewState('list')} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color={t.text} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: t.text, marginBottom: 0 }]} numberOfLines={1}>
                {selectedSubject?.subject_name}
              </Text>
            </View>
            <Pressable
              onPress={() => setShowDatePicker(true)}
              style={[styles.dateBtn, { backgroundColor: t.card, borderColor: t.border }]}
            >
              <Ionicons name="calendar-outline" size={16} color={t.primary} />
              <Text style={{ color: t.text, fontWeight: '600', fontSize: 13 }}>{dateStr}</Text>
            </Pressable>
          </View>

          <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
            <Text style={[styles.sectionLabel, { color: t.textSecondary }]}>Lecture Session</Text>
            <Pressable
              onPress={() => setShowSessionPicker(true)}
              disabled={completedSessions.length >= 5}
              style={[
                styles.dropdown,
                { backgroundColor: t.card, borderColor: t.border, opacity: completedSessions.length >= 5 ? 0.6 : 1 },
              ]}
            >
              <Text style={{ color: t.text, fontWeight: '600' }}>
                {completedSessions.length >= 5 ? 'All Sessions Completed' : `Session ${lectureSession}`}
              </Text>
              {completedSessions.length < 5 && <Ionicons name="chevron-down" size={20} color={t.textMuted} />}
            </Pressable>
          </View>

          <Modal
            visible={showSessionPicker}
            transparent
            animationType="fade"
            onRequestClose={() => setShowSessionPicker(false)}
          >
            <Pressable
              style={styles.modalOverlay}
              onPress={() => setShowSessionPicker(false)}
            >
              <View style={[styles.pickerCard, { backgroundColor: t.card }]}>
                <Text style={[styles.pickerTitle, { color: t.text }]}>Select Available Session</Text>
                {[1, 2, 3, 4, 5].filter(s => !completedSessions.includes(s) || s === lectureSession).map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => {
                      setLectureSession(s);
                      setShowSessionPicker(false);
                    }}
                    style={[
                      styles.pickerOption,
                      { borderBottomColor: t.border },
                      lectureSession === s && { backgroundColor: t.primary + '11' },
                    ]}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text
                        style={{
                          color: lectureSession === s ? t.primary : t.text,
                          fontWeight: lectureSession === s ? '700' : '500',
                          fontSize: 16,
                        }}
                      >
                        Session {s}
                      </Text>
                      {completedSessions.includes(s) && (
                        <View style={{ backgroundColor: t.success + '22', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                          <Text style={{ color: t.success, fontSize: 10, fontWeight: '700' }}>SUBMITTED</Text>
                        </View>
                      )}
                    </View>
                    {lectureSession === s && (
                      <Ionicons name="checkmark" size={20} color={t.primary} />
                    )}
                  </Pressable>
                ))}
                {[1, 2, 3, 4, 5].filter(s => !completedSessions.includes(s) || s === lectureSession).length === 0 && (
                  <Text style={{ textAlign: 'center', color: t.textMuted, padding: 20 }}>All sessions submitted for today.</Text>
                )}
              </View>
            </Pressable>
          </Modal>

          {showDatePicker ? (
            <DateTimePicker
              value={dateObj}
              mode="date"
              display="default"
              onChange={(_, d) => {
                if (Platform.OS === 'android') setShowDatePicker(false);
                if (d) setDateObj(d);
              }}
            />
          ) : null}

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search student"
            placeholderTextColor={t.textMuted}
            style={[
              styles.search,
              {
                backgroundColor: t.card,
                borderColor: t.border,
                color: t.text,
                marginHorizontal: 20,
              },
            ]}
          />

          <View style={[styles.tabs, { marginHorizontal: 20 }]}>
            {(['all', 'present', 'absent'] as const).map((k) => (
              <Pressable
                key={k}
                onPress={() => setFilter(k)}
                style={[
                  styles.tab,
                  filter === k && { borderBottomColor: t.primary, borderBottomWidth: 2 },
                ]}
              >
                <Text style={{ color: filter === k ? t.primary : t.textMuted, fontWeight: '600' }}>
                  {k === 'all' ? 'All' : k === 'present' ? 'Present' : 'Absent'}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={[styles.bulkRow, { paddingHorizontal: 20 }]}>
            <Pressable
              onPress={() => markAll(true)}
              style={[styles.bulk, { backgroundColor: t.success + '22' }]}
            >
              <Text style={{ color: t.success, fontWeight: '700' }}>Mark all P</Text>
            </Pressable>
            <Pressable
              onPress={() => markAll(false)}
              style={[styles.bulk, { backgroundColor: t.errorBackground }]}
            >
              <Text style={{ color: t.error, fontWeight: '700' }}>Mark all A</Text>
            </Pressable>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 20, paddingBottom: 20 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {filtered.map((r) => {
              const initials = r.name
                .split(/\s+/)
                .map((x) => x[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              const present = statusMap[r.id] ?? false;
              return (
                <View
                  key={r.id}
                  style={[
                    styles.row,
                    { backgroundColor: t.card, borderColor: t.border },
                  ]}
                >
                  <View style={[styles.av, { backgroundColor: t.primary }]}>
                    <Text style={{ color: t.onPrimary, fontWeight: '700' }}>{initials}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontWeight: '600' }}>{r.name}</Text>
                    <Text style={{ color: t.textMuted, fontSize: 12 }}>{r.roll_no}</Text>
                  </View>
                  <Pressable
                    onPress={() => setStatusMap((m) => ({ ...m, [r.id]: true }))}
                    style={[
                      styles.pa,
                      { backgroundColor: present ? t.success : t.progressTrack },
                    ]}
                  >
                    <Text style={{ color: present ? t.onPrimary : t.textMuted, fontWeight: '800' }}>
                      P
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setStatusMap((m) => ({ ...m, [r.id]: false }))}
                    style={[
                      styles.pa,
                      { backgroundColor: !present ? t.danger : t.progressTrack },
                    ]}
                  >
                    <Text style={{ color: !present ? t.onPrimary : t.textMuted, fontWeight: '800' }}>
                      A
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>

          <View
            style={[
              styles.footer,
              { backgroundColor: t.card, borderTopColor: t.border, paddingBottom: Math.max(insets.bottom, 16) },
            ]}
          >
            <Text style={{ color: t.textSecondary, marginBottom: 8 }}>
              {pCount} present · {aCount} absent · {roster.length} total · {dateStr}
            </Text>
            <Pressable
              onPress={submit}
              disabled={submitting || !roster.length}
              style={[
                styles.submit,
                { backgroundColor: t.primary, opacity: submitting ? 0.7 : 1 },
              ]}
            >
              <Text style={{ color: t.onPrimary, fontWeight: '700' }}>
                {submitting ? 'Submitting…' : 'Submit attendance'}
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  backBtn: { padding: 4, marginLeft: -4 },
  sectionLabel: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  pickerCard: {
    width: '100%',
    borderRadius: 20,
    padding: 16,
    gap: 4,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    paddingHorizontal: 12,
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
  },
  dateBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  subjectCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1, gap: 16 },
  subjectIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  subjectName: { fontSize: 18, fontWeight: '700' },
  search: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  tabs: { flexDirection: 'row', marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  bulkRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  bulk: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  av: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  pa: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  footer: {
    padding: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  submit: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
