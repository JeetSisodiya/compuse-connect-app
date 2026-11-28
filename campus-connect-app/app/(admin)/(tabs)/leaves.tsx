import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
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

type F = 'Pending' | 'Approved' | 'Rejected';

export default function AdminLeaves() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<F>('Pending');
  const [rows, setRows] = useState<LeaveRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const { data } = await api.get<LeaveRow[]>('/api/leaves/admin/list/');
    setRows(data);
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

  const filtered = useMemo(
    () => rows.filter((r) => r.status === filter),
    [rows, filter],
  );

  const patch = async (id: number, status: 'Approved' | 'Rejected') => {
    try {
      await api.patch(`/api/leaves/admin/update/${id}/`, { status });
      await load();
    } catch {
      Alert.alert('Error', 'Update failed.');
    }
  };

  const filters: F[] = ['Pending', 'Approved', 'Rejected'];

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: insets.top + 16 }}>
      <Text style={[styles.h, { color: t.text, paddingHorizontal: 20 }]}>Leave requests</Text>
      <View style={[styles.tabs, { borderColor: t.border }]}>
        {filters.map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.tab,
              filter === f && { borderBottomColor: t.primary, borderBottomWidth: 2 },
            ]}
          >
            <Text style={{ color: filter === f ? t.primary : t.textMuted, fontWeight: '600' }}>
              {f}
            </Text>
          </Pressable>
        ))}
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filtered.map((l) => (
          <View
            key={l.id}
            style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <View style={styles.top}>
              <Text style={[styles.name, { color: t.text }]}>{l.user_name}</Text>
              <View
                style={[
                  styles.pill,
                  {
                    backgroundColor:
                      l.status === 'Pending'
                        ? t.warning + '33'
                        : l.status === 'Approved'
                          ? t.success + '33'
                          : t.errorBackground,
                  },
                ]}
              >
                <Text
                  style={{
                    color:
                      l.status === 'Pending'
                        ? t.warning
                        : l.status === 'Approved'
                          ? t.success
                          : t.error,
                    fontWeight: '700',
                    fontSize: 12,
                  }}
                >
                  {l.status}
                </Text>
              </View>
            </View>
            <Text style={{ color: t.textMuted, marginTop: 6 }}>
              {formatShortDate(l.from_date)} → {formatShortDate(l.to_date)}
            </Text>
            <Text style={{ color: t.textSecondary, marginTop: 10 }}>{l.reason}</Text>
            {l.status === 'Pending' ? (
              <View style={styles.actions}>
                <Pressable
                  onPress={() => patch(l.id, 'Approved')}
                  style={[styles.act, { backgroundColor: t.success + '22' }]}
                >
                  <Ionicons name="checkmark" color={t.success} size={22} />
                </Pressable>
                <Pressable
                  onPress={() => patch(l.id, 'Rejected')}
                  style={[styles.act, { backgroundColor: t.errorBackground }]}
                >
                  <Ionicons name="close" color={t.error} size={22} />
                </Pressable>
              </View>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  card: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '700', flex: 1, marginRight: 8 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  act: { flex: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
