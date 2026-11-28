import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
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

type LeaveRow = {
  id: number;
  user_name: string;
  from_date: string;
  to_date: string;
  reason: string;
  status: string;
};

type AdminStats = { students: number; faculty: number };

export default function AdminDashboard() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [leavesRes, statsRes] = await Promise.all([
      api.get<LeaveRow[]>("/api/leaves/admin/list/"),
      api.get<AdminStats>("/api/users/admin/stats/"),
    ]);
    setLeaves(leavesRes.data);
    setStats(statsRes.data);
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

  const pending = leaves.filter((l) => l.status === 'Pending');
  const studentsTotal = stats?.students ?? null;
  const facultyTotal = stats?.faculty ?? null;

  const patchLeave = async (id: number, status: 'Approved' | 'Rejected') => {
    try {
      await api.patch(`/api/leaves/admin/update/${id}/`, { status });
      await load();
    } catch {
      Alert.alert('Error', 'Could not update leave.');
    }
  };

  const quick = [
    { label: 'Create student', path: '/(admin)/create-student' as const, icon: 'person-add' as const },
    { label: 'Create faculty', path: '/(admin)/create-faculty' as const, icon: 'briefcase' as const },
    { label: 'Create course', path: '/(admin)/create-course' as const, icon: 'book' as const },
    { label: 'Results', path: '/(admin)/manage-results' as const, icon: 'school' as const },
    { label: 'All leaves', path: '/(admin)/(tabs)/leaves' as const, icon: 'calendar' as const },
    { label: 'Feedback', path: '/(admin)/(tabs)/feedback' as const, icon: 'chatbubbles' as const },
    { label: 'Notices', path: '/(admin)/manage-announcements' as const, icon: 'megaphone' as const },
  ];

  const name =
    `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim() ||
    user?.username;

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
          <Text style={[styles.greet, { color: t.textMuted }]}>Welcome back</Text>
          <Text style={[styles.name, { color: t.text }]}>{name}</Text>
          <View style={[styles.badge, { backgroundColor: t.pillAdmin }]}>
            <Text style={[styles.badgeTxt, { color: t.primary }]}>Administrator</Text>
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.stat, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.statN, { color: t.textMuted }]}>
            {studentsTotal ?? '—'}
          </Text>
          <Text style={[styles.statL, { color: t.textMuted }]}>Students</Text>
        </View>
        <View style={[styles.stat, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.statN, { color: t.textMuted }]}>
            {facultyTotal ?? '—'}
          </Text>
          <Text style={[styles.statL, { color: t.textMuted }]}>Faculty</Text>
        </View>
        <View style={[styles.stat, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.statN, { color: t.warning }]}>{pending.length}</Text>
          <Text style={[styles.statL, { color: t.textMuted }]}>Pending leaves</Text>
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

      <Text style={[styles.sec, { color: t.text }]}>Pending leave requests</Text>
      {pending.length === 0 ? (
        <Text style={{ color: t.textMuted }}>No pending requests.</Text>
      ) : (
        pending.slice(0, 8).map((l) => (
          <View
            key={l.id}
            style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <Text style={[styles.cn, { color: t.text }]}>{l.user_name}</Text>
            <Text style={{ color: t.textMuted, marginTop: 4 }}>
              {formatShortDate(l.from_date)} → {formatShortDate(l.to_date)}
            </Text>
            <Text style={{ color: t.textSecondary, marginTop: 8 }} numberOfLines={2}>
              {l.reason}
            </Text>
            <View style={styles.actions}>
              <Pressable
                onPress={() => patchLeave(l.id, 'Approved')}
                style={[styles.ok, { backgroundColor: t.success + '22' }]}
              >
                <Ionicons name="checkmark" size={22} color={t.success} />
              </Pressable>
              <Pressable
                onPress={() => patchLeave(l.id, 'Rejected')}
                style={[styles.ok, { backgroundColor: t.errorBackground }]}
              >
                <Ionicons name="close" size={22} color={t.error} />
              </Pressable>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', marginBottom: 20 },
  greet: { fontSize: 14 },
  name: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  badge: { alignSelf: 'flex-start', marginTop: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeTxt: { fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  stat: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 12 },
  statN: { fontSize: 20, fontWeight: '800' },
  statL: { fontSize: 12, marginTop: 4 },
  sec: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  gi: { width: '47%', borderRadius: 14, borderWidth: 1, padding: 16, gap: 8 },
  gl: { fontSize: 14, fontWeight: '600' },
  card: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 12 },
  cn: { fontSize: 16, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  ok: { flex: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
