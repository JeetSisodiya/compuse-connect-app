import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatShortDate } from '@/lib/dates';

type Row = { id: number; user_name: string; message: string; created_at: string };

export default function AdminFeedback() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<Row[]>('/api/feedback/admin/list/');
      setRows(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 40,
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.h, { color: t.text }]}>Student Feedback</Text>
          <Text style={[styles.sub, { color: t.textMuted }]}>
            Review thoughts and suggestions from students.
          </Text>
        </View>

        {loading && !refreshing ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
        ) : rows.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={64} color={t.border} />
            <Text style={[styles.emptyText, { color: t.textMuted }]}>No feedback received yet.</Text>
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            {rows.map((r) => (
              <View
                key={r.id}
                style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.avatar, { backgroundColor: t.primary + '15' }]}>
                    <Text style={{ color: t.primary, fontWeight: '800', fontSize: 14 }}>
                      {r.user_name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.name, { color: t.text }]}>{r.user_name}</Text>
                    <Text style={{ color: t.textMuted, fontSize: 12, marginTop: 2 }}>
                      {formatShortDate(r.created_at)}
                    </Text>
                  </View>
                  <Ionicons name="chatbox-outline" size={18} color={t.textMuted} />
                </View>
                
                <View style={[styles.divider, { backgroundColor: t.border }]} />
                
                <Text style={[styles.message, { color: t.textSecondary }]}>
                  {r.message}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 24 },
  h: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  sub: { fontSize: 15, marginTop: 4 },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyText: { marginTop: 16, fontSize: 16, fontWeight: '600' },
  card: { borderRadius: 20, borderWidth: 1, padding: 16, elevation: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '700' },
  divider: { height: 1, marginVertical: 12, opacity: 0.5 },
  message: { fontSize: 15, lineHeight: 22, fontStyle: 'italic' },
});
