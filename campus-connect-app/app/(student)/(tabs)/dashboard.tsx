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

type Announcement = {
  id: number;
  title: string;
  message: string;
  posted_by: string;
  created_at: string;
};

type AssignmentRow = {
  id: number;
  title: string;
  due_date: string;
  submitted: boolean;
};

type AttendanceRow = {
  id: number;
  subject_name: string;
  date: string;
  status: boolean;
};

export default function StudentDashboard() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [attendanceRows, setAttendanceRows] = useState<AttendanceRow[]>([]);

  const load = useCallback(async () => {
    const [annRes, asgRes, attRes] = await Promise.allSettled([
      api.get<{ results?: Announcement[] } | Announcement[]>(
        '/api/announcements/student/view/',
      ),
      api.get<AssignmentRow[]>('/api/assignments/student/list/'),
      api.get<AttendanceRow[]>('/api/attendance/student/view/'),
    ]);

    if (annRes.status === 'fulfilled') {
      const annPayload = annRes.value.data;
      const annList = Array.isArray(annPayload)
        ? annPayload
        : annPayload.results ?? [];
      setAnnouncements(annList);
    }
    if (asgRes.status === 'fulfilled') setAssignments(asgRes.value.data);
    if (attRes.status === 'fulfilled') setAttendanceRows(attRes.value.data);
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

  const present = attendanceRows.filter((r) => r.status).length;
  const totalAtt = attendanceRows.length;
  const attPct = totalAtt ? Math.round((present / totalAtt) * 100) : 0;

  const now = new Date();
  const dueTasks = assignments.filter((a) => {
    if (a.submitted) return false;
    return new Date(a.due_date) >= now;
  }).length;

  const displayName =
    `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim() ||
    user?.username ||
    'Student';

  const initials = displayName
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const quick = [
    {
      label: 'Assignments',
      icon: 'document-text' as const,
      path: '/(student)/(tabs)/assignments',
    },
    {
      label: 'Attendance',
      icon: 'calendar' as const,
      path: '/(student)/(tabs)/attendance',
    },
    {
      label: 'Results',
      icon: 'school' as const,
      path: '/(student)/(tabs)/results',
    },
    {
      label: 'Leave',
      icon: 'exit-outline' as const,
      path: '/(student)/leave',
    },
    {
      label: 'Material',
      icon: 'book-outline' as const,
      path: '/(student)/materials/subjects',
    },
    {
      label: 'Feedback',
      icon: 'chatbox-ellipses-outline' as const,
      path: '/(student)/feedback',
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: 32,
        paddingHorizontal: 20,
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.greet, { color: t.textMuted }]}>Welcome back</Text>
          <Text style={[styles.name, { color: t.text }]}>{displayName}</Text>
          <View
            style={[
              styles.badge,
              { backgroundColor: t.pillStudent, marginTop: 8 },
            ]}
          >
            <Text style={[styles.badgeText, { color: t.primary }]}>Student</Text>
          </View>
        </View>

      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.statVal, { color: t.primary }]}>{attPct}%</Text>
          <Text style={[styles.statLbl, { color: t.textMuted }]}>Attendance</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.statVal, { color: t.warning }]}>{dueTasks}</Text>
          <Text style={[styles.statLbl, { color: t.textMuted }]}>Due tasks</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.statVal, { color: t.textSecondary }]}>—</Text>
          <Text style={[styles.statLbl, { color: t.textMuted }]}>Leave</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: t.text }]}>Quick actions</Text>
      <View style={styles.grid}>
        {quick.map((q) => (
          <Pressable
            key={q.path}
            onPress={() => router.push(q.path as never)}
            style={({ pressed }) => [
              styles.gridItem,
              {
                backgroundColor: t.card,
                borderColor: t.border,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
          >
            <Ionicons name={q.icon} size={26} color={t.primary} />
            <Text style={[styles.gridLabel, { color: t.text }]}>{q.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: t.text }]}>Announcements</Text>
      {announcements.length === 0 ? (
        <Text style={{ color: t.textMuted }}>No announcements yet.</Text>
      ) : (
        announcements.slice(0, 8).map((a) => (
          <View
            key={a.id}
            style={[
              styles.annCard,
              { backgroundColor: t.card, borderColor: t.border },
            ]}
          >
            <View style={styles.annTop}>
              <Text style={[styles.annTitle, { color: t.text }]}>{a.title}</Text>
              <View
                style={[
                  styles.pill,
                  { backgroundColor: t.pillStudent },
                ]}
              >
                <Text style={[styles.pillTxt, { color: t.primary }]}>For you</Text>
              </View>
            </View>
            <Text style={[styles.annMeta, { color: t.textMuted }]}>
              {a.posted_by} · {formatShortDate(a.created_at)}
            </Text>
            <Text style={[styles.annBody, { color: t.textSecondary }]} numberOfLines={3}>
              {a.message}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  greet: { fontSize: 14 },
  name: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: { fontSize: 12, fontWeight: '600' },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  statVal: { fontSize: 20, fontWeight: '700' },
  statLbl: { fontSize: 12, marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  gridItem: {
    width: '47%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  gridLabel: { fontSize: 14, fontWeight: '600' },
  annCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  annTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  annTitle: { flex: 1, fontSize: 16, fontWeight: '600' },
  pill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  pillTxt: { fontSize: 11, fontWeight: '600' },
  annMeta: { fontSize: 12, marginTop: 6 },
  annBody: { fontSize: 14, marginTop: 8, lineHeight: 20 },
});
