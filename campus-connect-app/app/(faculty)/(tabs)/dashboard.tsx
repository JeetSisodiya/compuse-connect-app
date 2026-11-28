import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatShortDate } from '@/lib/dates';

type Asg = { id: number; title: string; due_date: string; subject_name: string; course_name: string; semester_number: number; total_students: number; };
type Sub = { id: number; student_name: string; submitted_at: string; status: string };
type Ann = { id: number; title: string; message: string; posted_by: string; created_at: string };

export default function FacultyDashboard() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [subjects, setSubjects] = useState<{ id: number }[]>([]);
  const [announcements, setAnnouncements] = useState<Ann[]>([]);
  const [recentSubs, setRecentSubs] = useState<
    { assignmentId: number; title: string; courseName: string; semesterNumber: number; totalStudents: number; dueDate: string; rows: Sub[] }[]
  >([]);

  const load = useCallback(async () => {
    const [aRes, sRes, annRes] = await Promise.allSettled([
      api.get<Asg[]>('/api/assignments/faculty/list/'),
      api.get<{ id: number }[]>('/api/academics/faculty/subjects/'),
      api.get<Ann[]>('/api/announcements/faculty/view/'),
    ]);
    if (sRes.status === 'fulfilled') setSubjects(sRes.value.data);
    if (annRes.status === 'fulfilled') setAnnouncements(annRes.value.data);

    const list = aRes.status === 'fulfilled' ? aRes.value.data : [];
    const top = list.slice(0, 3);
    const chunks = await Promise.all(
      top.map(async (x) => {
        try {
          const { data } = await api.get<Sub[]>(
            `/api/assignments/faculty/submissions/${x.id}/`,
          );
          return { assignmentId: x.id, title: x.title, courseName: x.course_name, semesterNumber: x.semester_number, totalStudents: x.total_students, dueDate: x.due_date, rows: data };
        } catch {
          return { assignmentId: x.id, title: x.title, courseName: x.course_name, semesterNumber: x.semester_number, totalStudents: x.total_students, dueDate: x.due_date, rows: [] as Sub[] };
        }
      }),
    );
    setRecentSubs(chunks);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const name =
    `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim() ||
    user?.username;

  const submissionsCount = recentSubs.reduce((a, c) => a + c.rows.length, 0);
  const quick = [
    { label: 'Mark attendance', path: '/(faculty)/(tabs)/mark-attendance' as const, icon: 'checkbox' as const },
    { label: 'Submissions', path: '/(faculty)/(tabs)/grade' as const, icon: 'document-text-outline' as const },
    { label: 'Assignments', path: '/(faculty)/assignments' as const, icon: 'cloud-upload' as const },
    { label: 'Upload results', path: '/(faculty)/upload-results' as const, icon: 'stats-chart' as const },
    { label: 'Announcement', path: '/(faculty)/announcement' as const, icon: 'megaphone' as const },
    { label: 'Leave', path: '/(faculty)/leave' as const, icon: 'exit-outline' as const },
    { label: 'Material', path: '/(faculty)/manage-materials' as const, icon: 'book-outline' as const },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 20,
        paddingBottom: 32,
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.greet, { color: t.textMuted }]}>Welcome</Text>
          <Text style={[styles.name, { color: t.text }]}>{name}</Text>
          <View style={[styles.badge, { backgroundColor: t.pillFaculty }]}>
            <Text style={[styles.badgeTxt, { color: t.success }]}>Faculty</Text>
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.stat, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.statN, { color: t.primary }]}>{subjects.length}</Text>
          <Text style={[styles.statL, { color: t.textMuted }]}>Subjects</Text>
        </View>
        <View style={[styles.stat, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.statN, { color: t.warning }]}>{submissionsCount}</Text>
          <Text style={[styles.statL, { color: t.textMuted }]}>Submissions</Text>
        </View>
      </View>

      <Text style={[styles.sec, { color: t.text }]}>Quick actions</Text>
      <View style={styles.grid}>
        {quick.map((q) => (
          <Pressable
            key={q.path}
            onPress={() => router.push(q.path as never)}
            style={({ pressed }) => [
              styles.gi,
              {
                backgroundColor: t.card,
                borderColor: t.border,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
          >
            <Ionicons name={q.icon} size={24} color={t.primary} />
            <Text style={[styles.gl, { color: t.text }]}>{q.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={[styles.sec, { color: t.text }]}>Recent submissions</Text>
      {recentSubs.map((block) => {
        const newCount = block.rows.filter((r) => r.status === 'Pending').length;
        const done = block.totalStudents > 0
          ? Math.min(100, Math.round((block.rows.length / block.totalStudents) * 100))
          : 0;

        const dueStr = new Date(block.dueDate).toDateString() === new Date().toDateString() 
            ? 'Due today' 
            : `Due ${formatShortDate(block.dueDate)}`;

        return (
          <View
            key={block.assignmentId}
            style={[styles.subCard, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <View style={styles.subTopRow}>
              <Text style={[styles.subCardT, { color: t.text }]}>{block.title}</Text>
              {newCount > 0 ? (
                <View style={[styles.newB]}>
                  <Text style={{ color: '#004d40', fontWeight: '700', fontSize: 12 }}>{newCount} new</Text>
                </View>
              ) : null}
            </View>
            <Text style={{ color: t.textMuted, fontSize: 13, marginBottom: 8 }}>
              {block.courseName} Sem {block.semesterNumber} · {dueStr} · {block.rows.length} / {block.totalStudents} submitted
            </Text>
            
            <View style={[styles.subBar, { backgroundColor: t.progressTrack }]}>
              <View style={[styles.subBarFill, { width: `${done}%` }]} />
            </View>
            
            <Pressable 
              onPress={() => router.push('/(faculty)/(tabs)/grade')}
              style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}
            >
              <Text style={{ color: t.primary, fontWeight: '600', fontSize: 14 }}>Tap to view</Text>
              <Ionicons name="arrow-forward" size={16} color={t.primary} style={{ marginLeft: 4 }} />
            </Pressable>
          </View>
        );
      })}

      <Text style={[styles.sec, { color: t.text }]}>Announcements</Text>
      {announcements.length === 0 ? (
        <Text style={{ color: t.textMuted, marginBottom: 20 }}>No announcements for you.</Text>
      ) : (
        announcements.slice(0, 5).map((a) => (
          <View key={a.id} style={[styles.annCard, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={[styles.subT, { color: t.text }]}>{a.title}</Text>
            <Text style={{ color: t.textMuted, fontSize: 12, marginTop: 4 }}>
              {a.posted_by} · {formatShortDate(a.created_at)}
            </Text>
            <Text style={{ color: t.textSecondary, marginTop: 8, lineHeight: 20 }} numberOfLines={3}>
              {a.message}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', marginBottom: 16 },
  greet: { fontSize: 14 },
  name: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  badge: { alignSelf: 'flex-start', marginTop: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeTxt: { fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  stat: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 12 },
  statN: { fontSize: 20, fontWeight: '800' },
  statL: { fontSize: 12, marginTop: 4 },
  sec: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  gi: { width: '31%', borderRadius: 12, borderWidth: 1, padding: 12, gap: 6, minHeight: 88 },
  gl: { fontSize: 12, fontWeight: '600' },
  subCard: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 16 },
  subTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  subCardT: { fontSize: 16, fontWeight: '700', flex: 1, marginRight: 8 },
  newB: { backgroundColor: '#e0f2f1', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  subBar: { height: 6, borderRadius: 4, overflow: 'hidden' },
  subBarFill: { height: '100%', backgroundColor: '#059669' },
  annCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 12 },
  subT: { fontSize: 16, fontWeight: '700' },
});
