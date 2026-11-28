import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { useFocusEffect } from '@react-navigation/native';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type LeaveRequest = {
  id: number;
  from_date: string;
  to_date: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
};

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export default function FacultyLeave() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const [history, setHistory] = useState<LeaveRequest[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const { data } = await api.get<LeaveRequest[]>('/api/leaves/faculty/request/');
      setHistory(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingHistory(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return t.success;
      case 'Rejected': return t.error;
      default: return t.warning;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadHistory(); }} />}
      >
        <Text style={[styles.headerLabel, { color: t.textMuted }]}>MY LEAVE HISTORY</Text>
        
        {loadingHistory ? (
          <ActivityIndicator style={{ marginTop: 20 }} color={t.primary} />
        ) : history.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: t.card, borderColor: t.border }]}>
            <Ionicons name="calendar-outline" size={48} color={t.textMuted} />
            <Text style={{ color: t.textMuted, marginTop: 12, fontWeight: '600' }}>No leave history yet</Text>
            <Text style={{ color: t.textMuted, marginTop: 4, fontSize: 12 }}>Tap the + button to apply</Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {history.map((item) => (
              <View key={item.id} style={[styles.historyCard, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardDates, { color: t.text }]}>
                      {item.from_date} — {item.to_date}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 }}>
                      <Ionicons name="time-outline" size={14} color={t.textMuted} />
                      <Text style={{ color: t.textMuted, fontSize: 12 }}>
                        Applied for {item.reason.length > 20 ? item.reason.slice(0, 20) + '...' : item.reason}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.statusPill, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                    <Text style={{ color: getStatusColor(item.status), fontWeight: '700', fontSize: 12 }}>
                      {item.status}
                    </Text>
                  </View>
                </View>
                <View style={[styles.divider, { backgroundColor: t.border }]} />
                <Text style={[styles.cardReason, { color: t.textSecondary }]}>
                  {item.reason}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <Pressable
        onPress={() => router.push('/(faculty)/apply-leave' as any)}
        style={[styles.fab, { backgroundColor: t.primary, bottom: insets.bottom + 20 }]}
      >
        <Ionicons name="add" size={32} color={t.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  headerLabel: { fontSize: 12, fontWeight: '800', marginBottom: 16, letterSpacing: 1 },
  emptyBox: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 60, 
    borderRadius: 24, 
    borderWidth: 1, 
    borderStyle: 'dashed' 
  },
  historyCard: { borderRadius: 16, borderWidth: 1, padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardDates: { fontSize: 16, fontWeight: '700' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  divider: { height: 1, marginVertical: 12 },
  cardReason: { fontSize: 14, fontStyle: 'italic' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 20, 
    borderBottomWidth: 1 
  },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  lbl: { fontSize: 11, fontWeight: '800', marginBottom: 8, letterSpacing: 1 },
  pick: { borderWidth: 1, borderRadius: 12, padding: 12 },
  durationBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  area: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 120,
    padding: 14,
    textAlignVertical: 'top',
    fontSize: 15,
  },
  btn: {
    marginTop: 32,
    height: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});


