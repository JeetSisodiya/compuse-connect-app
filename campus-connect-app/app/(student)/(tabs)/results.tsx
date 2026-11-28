import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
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

type SemSummary = {
  id: number;
  semester_number: number;
  spi: number | null;
  subject_count: number;
  term_name: string | null;
  status: 'completed' | 'current' | 'upcoming';
  is_best: boolean;
};

type ResultSummary = {
  student_name: string;
  course_name: string;
  cgpa: number;
  completed_count: number;
  best_sem: number;
  best_spi: number;
  semesters: SemSummary[];
};

export default function StudentResults() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<ResultSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSummary = useCallback(async () => {
    try {
      const res = await api.get<ResultSummary>('/api/results/student/summary/');
      setData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSummary().catch(() => undefined);
  }, [loadSummary]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSummary();
  };

  if (loading && !data) {
    return (
      <View style={{ flex: 1, backgroundColor: t.background, justifyContent: 'center' }}>
        <ActivityIndicator color={t.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.primary }}>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 24 }}>
        <View style={{ marginBottom: 12 }}>
          <Text style={styles.headerTitle}>My results</Text>
        </View>
        <Text style={styles.headerSub}>{data?.course_name} · {data?.student_name}</Text>
      </View>

      <View style={[styles.content, { backgroundColor: t.background }]}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />}
        >
          {/* CGPA Card */}
          <View style={[styles.cgpaCard, { backgroundColor: t.primary }]}>
            <Text style={styles.cgpaLabel}>OVERALL CGPA</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 8 }}>
              <Text style={styles.cgpaValue}>{data?.cgpa.toFixed(1) || '0.0'}</Text>
              <Text style={styles.cgpaMax}> / 10.0</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${(data?.cgpa || 0) * 10}%` }]} />
            </View>
            <View style={styles.cgpaFooter}>
              <Text style={styles.cgpaFooterText}>Best: Sem {data?.best_sem} - {data?.best_spi} SGPA</Text>
              <Text style={styles.cgpaFooterText}>{data?.completed_count} sems completed</Text>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: t.textSecondary }]}>SEMESTER-WISE RESULTS</Text>

          {data?.semesters.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => {
                if (s.status !== 'upcoming') {
                   router.push({
                     pathname: '/(student)/results-detail',
                     params: { 
                       semId: s.id.toString(), 
                       semNum: s.semester_number.toString(),
                       term: s.term_name || 'N/A',
                       subjects: s.subject_count.toString(),
                       spi: (s.spi ?? 0).toString(),
                       course: data?.course_name || 'Course'
                     }
                   });
                }
              }}
              style={[styles.semCard, { backgroundColor: t.card, borderColor: t.border }]}
            >
              <View style={[styles.semIcon, { backgroundColor: t.progressTrack }]}>
                <Text style={[styles.semIconText, { color: t.textSecondary }]}>S{s.semester_number}</Text>
              </View>
              
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={[styles.semTitle, { color: t.text }]}>Semester {s.semester_number}</Text>
                <Text style={{ color: t.textMuted, fontSize: 13, marginTop: 2 }}>
                  {s.subject_count} subjects - {s.term_name || 'Upcoming'}
                </Text>
                <View style={[styles.semProgressTrack, { backgroundColor: t.progressTrack, marginTop: 12 }]}>
                   {s.status === 'completed' && <View style={[styles.semProgressFill, { backgroundColor: t.primary, width: '100%' }]} />}
                   {s.status === 'current' && <View style={[styles.semProgressFill, { backgroundColor: t.warning, width: '60%' }]} />}
                </View>
              </View>
              
              <View style={{ alignItems: 'flex-end', justifyContent: 'space-between', marginLeft: 12, alignSelf: 'stretch' }}>
                {s.spi !== null ? (
                  <Text style={[styles.semSpi, { color: t.text }]}>{s.spi.toFixed(1)}</Text>
                ) : (
                  <View style={{ height: 24 }} />
                )}

                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {s.is_best && (
                    <View style={[styles.badge, { backgroundColor: t.success + '15' }]}>
                      <Text style={{ color: t.success, fontSize: 10, fontWeight: '700' }}>Best</Text>
                    </View>
                  )}
                  {s.status === 'current' && (
                    <View style={[styles.badge, { backgroundColor: t.warning + '15' }]}>
                      <Text style={{ color: t.warning, fontSize: 10, fontWeight: '700' }}>Current</Text>
                    </View>
                  )}
                  {s.status === 'upcoming' && (
                    <View style={[styles.badge, { backgroundColor: t.border }]}>
                      <Text style={{ color: t.textMuted, fontSize: 10, fontWeight: '700' }}>Upcoming</Text>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          ))}

          {/* Disclaimer Box */}
          <View style={[styles.disclaimer, { backgroundColor: t.infoBackground || t.progressTrack + '44' }]}>
            <Ionicons name="information-circle-outline" size={20} color={t.primary} />
            <Text style={[styles.disclaimerText, { color: t.textSecondary }]}>
              Results are published by faculty. Contact your faculty if results are incomplete.
            </Text>
          </View>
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
  cgpaCard: { padding: 24, borderRadius: 24, marginBottom: 24 },
  cgpaLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  cgpaValue: { color: '#fff', fontSize: 44, fontWeight: '800' },
  cgpaMax: { color: 'rgba(255,255,255,0.7)', fontSize: 20, fontWeight: '600', marginBottom: 8 },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, marginTop: 16 },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 3 },
  cgpaFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  cgpaFooterText: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '600' },
  sectionTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 1, marginBottom: 16 },
  semCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20, borderWidth: 1, marginBottom: 12 },
  semIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  semIconText: { fontWeight: '700', fontSize: 16 },
  semTitle: { fontSize: 16, fontWeight: '700' },
  semSpi: { fontSize: 18, fontWeight: '800' },
  semProgressTrack: { height: 4, borderRadius: 2, marginTop: 12, overflow: 'hidden' },
  semProgressFill: { height: '100%', borderRadius: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginLeft: 8 },
  disclaimer: { flexDirection: 'row', padding: 16, borderRadius: 16, gap: 12, marginTop: 12 },
  disclaimerText: { flex: 1, fontSize: 13, lineHeight: 18 },
});
