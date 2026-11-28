import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, View, RefreshControl
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type Announcement = {
  id: number;
  title: string;
  message: string;
  target_role: string;
  created_at: string;
  is_active: boolean;
};

export default function ManageAnnouncements() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<Announcement[]>('/api/announcements/admin/list/');
      setAnnouncements(data);
    } catch (error) {
      console.error('Failed to load announcements:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const getTargetBadgeColor = (role: string) => {
    switch (role) {
      case 'STUDENT': return t.primary;
      case 'FACULTY': return t.warning;
      default: return t.success;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <View style={{ paddingHorizontal: 20, paddingTop: insets.top + -15, marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={[styles.header, { color: t.text }]}>Announcements</Text>
            <Text style={{ color: t.textMuted }}>View and edit all notices</Text>
          </View>
          <Pressable 
            onPress={() => router.push('/(admin)/create-announcement' as any)}
            style={[styles.addBtn, { backgroundColor: t.primary }]}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </Pressable>
        </View>
      </View>

      {loading && !refreshing ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
      ) : (
        <ScrollView 
          contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />
          }
        >
          {announcements.length === 0 && (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Ionicons name="megaphone-outline" size={60} color={t.border} />
              <Text style={{ color: t.textMuted, marginTop: 12 }}>No announcements found.</Text>
            </View>
          )}
          {announcements.map((item) => (
            <Pressable 
              key={item.id} 
              onPress={() => router.push(`/(admin)/edit-announcement?id=${item.id}` as any)}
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
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Text style={[styles.title, { color: t.text }]} numberOfLines={1}>{item.title}</Text>
                  <View style={[styles.badge, { backgroundColor: getTargetBadgeColor(item.target_role) + '15' }]}>
                    <Text style={{ color: getTargetBadgeColor(item.target_role), fontSize: 10, fontWeight: '800' }}>
                      {item.target_role}
                    </Text>
                  </View>
                </View>
                <Text style={{ color: t.textSecondary, marginTop: 4 }} numberOfLines={2}>{item.message}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
                  <Ionicons name="time-outline" size={14} color={t.textMuted} />
                  <Text style={{ color: t.textMuted, fontSize: 12, marginLeft: 4 }}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                  {!item.is_active && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 12 }}>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.danger, marginRight: 4 }} />
                      <Text style={{ color: t.danger, fontSize: 12 }}>Inactive</Text>
                    </View>
                  )}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={t.textMuted} style={{ marginLeft: 8 }} />
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 24, fontWeight: '800' },
  addBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  card: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 18, 
    borderWidth: 1 
  },
  title: { fontSize: 17, fontWeight: '700', flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
});
