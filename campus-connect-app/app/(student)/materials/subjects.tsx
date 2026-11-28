import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, View, RefreshControl
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type Subject = {
  id: number;
  subject_name: string;
  faculty_name: string;
};

export default function MaterialSubjects() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get<Subject[]>('/api/academics/student/subjects/');
      setSubjects(data);
    } catch (error) {
      console.error('Failed to load subjects:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <View style={{ paddingTop: insets.top + -15 }} />

      {loading && !refreshing ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />
          }
        >
          {subjects.length === 0 && (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Ionicons name="book-outline" size={60} color={t.border} />
              <Text style={{ color: t.textMuted, marginTop: 12 }}>No subjects found for your current semester.</Text>
            </View>
          )}
          {subjects.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => router.push({
                pathname: '/(student)/materials/list',
                params: { subject_id: s.id, subject_name: s.subject_name }
              } as any)}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: t.card,
                  borderColor: t.border,
                  opacity: pressed ? 0.7 : 1
                }
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: t.text }]}>{s.subject_name}</Text>
                <Text style={{ color: t.textSecondary, marginTop: 4 }}>
                  Faculty: {s.faculty_name}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={t.textMuted} />
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 24, fontWeight: '800' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 18,
    borderWidth: 1
  },
  title: { fontSize: 18, fontWeight: '700' },
});
