import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type ResultRow = {
  id: number;
  subject_name: string;
  faculty_name: string;
  marks: number;
  max_marks: number;
  grade: string;
};

export default function ResultsDetail() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const semId = params.semId as string;
  const semNum = params.semNum as string || '—';
  const term = params.term as string || 'N/A';
  const subjects = params.subjects as string || '0';
  const spi = params.spi as string || '0.0';
  const course = params.course as string || 'Course';

  const [rows, setRows] = useState<ResultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchResults = useCallback(async () => {
    try {
      const { data } = await api.get<ResultRow[]>(`/api/results/student/view/?semester=${semId}`);
      setRows(data);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [semId]);

  useEffect(() => {
    fetchResults().catch(() => undefined);
  }, [fetchResults]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchResults();
  };

  const stats = useMemo(() => {
    if (!rows.length) return { total: 0, percentage: 0 };
    const total = rows.reduce((acc, r) => acc + r.marks, 0);
    const max = rows.reduce((acc, r) => acc + (r.max_marks || 100), 0);
    const percentage = Math.round((total / max) * 100);
    return { total, percentage };
  }, [rows]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: t.background, justifyContent: 'center' }}>
        <ActivityIndicator color={t.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.primary }}>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </Pressable>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 8 }}>Results</Text>
        </View>
        <Text style={styles.headerTitle}>Semester {semNum}</Text>
        <Text style={styles.headerSub}>{course} - {subjects} subjects</Text>
      </View>

      <View style={[styles.content, { backgroundColor: t.background }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />}
        >
          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: t.card, borderColor: t.border }]}>
              <Text style={[styles.statVal, { color: t.primary }]}>{spi}</Text>
              <Text style={[styles.statLbl, { color: t.textMuted }]}>SGPA</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: t.card, borderColor: t.border }]}>
              <Text style={[styles.statVal, { color: t.text }]}>{stats.total}</Text>
              <Text style={[styles.statLbl, { color: t.textMuted }]}>Total marks</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: t.card, borderColor: t.border }]}>
              <Text style={[styles.statVal, { color: t.warning }]}>{stats.percentage}%</Text>
              <Text style={[styles.statLbl, { color: t.textMuted }]}>Percentage</Text>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: t.textSecondary, marginTop: 24, marginBottom: 16 }]}>SUBJECT-WISE</Text>

          {rows.map((r, idx) => {
            const isTop = r.marks >= 90;
            const isLow = r.marks < 40;
            const badgeColor = isTop ? t.success : isLow ? t.error : t.primary;

            return (
              <View key={r.id} style={[styles.subjCard, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.subjName, { color: t.text }]}>{r.subject_name}</Text>
                    <Text style={{ color: t.textMuted, fontSize: 13, marginTop: 4 }}>Prof. {r.faculty_name}</Text>
                  </View>
                  <View style={[styles.gradeBadge, { backgroundColor: badgeColor + '15' }]}>
                    <Text style={{ color: badgeColor, fontWeight: '800', fontSize: 14 }}>{r.grade}</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Text style={{ color: t.textMuted, fontSize: 12, fontWeight: '600' }}>Score</Text>
                      <Text style={{ color: t.text, fontSize: 12, fontWeight: '700' }}>{r.marks}/{r.max_marks || 100}</Text>
                    </View>
                    <View style={[styles.subjProgressTrack, { backgroundColor: t.progressTrack }]}>
                      <View style={[styles.subjProgressFill, { backgroundColor: badgeColor, width: `${(r.marks / (r.max_marks || 100)) * 100}%` }]} />
                    </View>
                  </View>
                  <View style={{ width: 1, height: 24, backgroundColor: t.border }} />
                  <View>
                    <Text style={{ color: t.textMuted, fontSize: 10, fontWeight: '600', textTransform: 'uppercase' }}>Rank</Text>
                    <Text style={{ color: t.text, fontSize: 13, fontWeight: '700' }}>#{idx + 1}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  content: { flex: 1, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: { flex: 1, padding: 16, borderRadius: 20, borderWidth: 1, alignItems: 'center' },
  statVal: { fontSize: 24, fontWeight: '800' },
  statLbl: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  sectionTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  subjCard: { padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1 },
  subjName: { fontSize: 16, fontWeight: '700' },
  gradeBadge: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  subjProgressTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  subjProgressFill: { height: '100%', borderRadius: 3 },
});
