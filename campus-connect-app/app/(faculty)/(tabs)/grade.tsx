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

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatShortDate } from '@/lib/dates';

type Assignment = {
  id: number;
  title: string;
  subject_name: string;
  course_name: string;
  semester_number: number;
  total_students: number;
  due_date: string;
};

export default function FacultySubmissions() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const { data } = await api.get<Assignment[]>('/api/assignments/faculty/list/');
    setAssignments(data);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    try { await load(); } finally { setRefreshing(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: insets.top + 16 }}>
      <View style={styles.header}>
        <Text style={[styles.screenTitle, { color: t.text }]}>Submissions</Text>
        <Text style={[styles.screenSub, { color: t.textMuted }]}>Select an assignment to review submissions</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {assignments.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color={t.border} />
            <Text style={[styles.emptyText, { color: t.textMuted }]}>No assignments uploaded yet.</Text>
          </View>
        ) : (
          assignments.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => router.push({
                pathname: '/(faculty)/assignment-submissions',
                params: { id: a.id, title: a.title }
              })}
              style={({ pressed }) => [
                styles.assignCard,
                { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.7 : 1 }
              ]}
            >
              <View style={styles.cardContent}>
                <View style={styles.titleRow}>
                  <Text style={[styles.assignTitle, { color: t.text }]}>{a.title}</Text>
                  <Ionicons name="chevron-forward" size={18} color={t.textMuted} />
                </View>
                
                <Text style={[styles.subjectName, { color: t.primary }]}>{a.subject_name}</Text>
                
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="school-outline" size={14} color={t.textMuted} />
                    <Text style={[styles.metaText, { color: t.textMuted }]}>
                      {a.course_name} · Sem {a.semester_number}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={14} color={t.textMuted} />
                    <Text style={[styles.metaText, { color: t.textMuted }]}>
                      Due {formatShortDate(a.due_date)}
                    </Text>
                  </View>
                </View>

                <View style={[styles.summaryFooter, { borderTopColor: t.border + '22' }]}>
                  <Text style={[styles.summaryText, { color: t.textSecondary }]}>
                    Review Submissions
                  </Text>
                  <Ionicons name="arrow-forward-circle" size={20} color={t.primary} />
                </View>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, marginBottom: 20 },
  screenTitle: { fontSize: 28, fontWeight: '800' },
  screenSub: { fontSize: 14, marginTop: 4 },
  assignCard: {
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: { padding: 16 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  assignTitle: { fontSize: 18, fontWeight: '700', flex: 1, marginRight: 10 },
  subjectName: { fontSize: 14, fontWeight: '600', marginBottom: 12 },
  metaRow: { gap: 6, marginBottom: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13 },
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  summaryText: { fontSize: 14, fontWeight: '600' },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyText: { fontSize: 16, marginTop: 16, fontWeight: '500' },
});
