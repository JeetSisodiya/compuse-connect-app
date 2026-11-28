import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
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
  due_date: string;
  subject_name: string;
  course_name: string;
  semester_number: number;
  total_students: number;
};

export default function FacultyAssignments() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [list, setList] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<Assignment[]>('/api/assignments/faculty/list/');
      setList(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const renderItem = ({ item }: { item: Assignment }) => {
    return (
      <Pressable 
        onPress={() => router.push({ pathname: '/(faculty)/edit-assignment', params: { id: item.id } })}
        style={({ pressed }) => [
          styles.card, 
          { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.8 : 1 }
        ]}
      >
        <View style={{ flex: 1 }}>
          <View style={styles.topRow}>
            <Text style={[styles.title, { color: t.text }]} numberOfLines={1}>
              {item.title}
            </Text>
            <View style={[styles.duePill, { backgroundColor: t.primary + '15' }]}>
              <Text style={[styles.dueTxt, { color: t.primary }]}>
                {formatShortDate(item.due_date)}
              </Text>
            </View>
          </View>
          
          <Text style={[styles.subject, { color: t.textSecondary }]}>
            {item.subject_name}
          </Text>
          
          <View style={styles.infoRow}>
            <Text style={{ color: t.textMuted, fontSize: 12 }}>
              {item.course_name} · Sem {item.semester_number} · {item.total_students} Students
            </Text>
          </View>
        </View>
        
        <Ionicons name="chevron-forward" size={20} color={t.textMuted} style={{ marginLeft: 8 }} />
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <View style={{ paddingTop: insets.top + -16 }} />

      {loading && !refreshing ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={t.primary} />
        </View>
      ) : (
        <FlatList
          data={list}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="document-text-outline" size={60} color={t.border} />
              <Text style={{ color: t.textMuted, marginTop: 12 }}>No assignments uploaded yet.</Text>
            </View>
          }
        />
      )}

      <Pressable
        onPress={() => router.push('/(faculty)/upload-assignment')}
        style={[styles.fab, { backgroundColor: t.primary, shadowColor: t.primary }]}
      >
        <Ionicons name="add" size={30} color={t.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  subject: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  duePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dueTxt: {
    fontSize: 12,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  empty: {
    alignItems: 'center',
    marginTop: 60,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
});
