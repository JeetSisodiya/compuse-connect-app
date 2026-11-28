import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState, useCallback } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView,
  StyleSheet, Text, View, RefreshControl, Alert
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import * as FileSystem from 'expo-file-system/legacy';
import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';

import { useTheme } from '@/context/ThemeContext';
import { api, mediaAbsoluteUrl } from '@/lib/api';

type Material = {
  id: number;
  title: string;
  subject_name: string;
  uploaded_at: string;
  description: string;
  file: string;
};

export default function ManageMaterials() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const load = async () => {
    try {
      const { data } = await api.get<Material[]>('/api/academics/faculty/materials/list/');
      setMaterials(data);
    } catch (error) {
      console.error('Failed to load materials:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDownload = async (m: Material) => {
    setDownloadingId(m.id);
    try {
      const fullUrl = mediaAbsoluteUrl(m.file);
      if (!fullUrl) throw new Error('Invalid URL');
      const encodedUrl = encodeURI(fullUrl);
      const fileName = m.file.split('/').pop() || 'file';
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
      const res = await FileSystem.downloadAsync(encodedUrl, fileUri);
      if (res.status === 200) {
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(res.uri, {
            mimeType: res.headers['content-type'] || 'application/octet-stream',
          });
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Download failed.');
    } finally {
      setDownloadingId(null);
    }
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <View style={{ paddingTop: insets.top - 15 }} />

      {loading && !refreshing ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
      ) : (
        <ScrollView 
          contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />
          }
        >
          {materials.length === 0 && (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Ionicons name="document-text-outline" size={60} color={t.border} />
              <Text style={{ color: t.textMuted, marginTop: 12 }}>No materials uploaded yet.</Text>
            </View>
          )}
          {materials.map((m) => (
            <View 
              key={m.id} 
              style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: t.text }]}>{m.title}</Text>
                <Text style={{ color: t.textSecondary, marginTop: 4, fontSize: 13 }}>
                  Subject: {m.subject_name}
                </Text>
                
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
                  <Pressable 
                    onPress={() => router.push({ pathname: '/(faculty)/edit-material', params: { id: m.id } } as any)}
                    style={[styles.miniBtn, { backgroundColor: t.primary + '15', borderColor: t.primary }]}
                  >
                    <Ionicons name="pencil" size={16} color={t.primary} />
                    <Text style={{ color: t.primary, fontWeight: '600', marginLeft: 4 }}>Edit</Text>
                  </Pressable>

                  <Pressable 
                    onPress={() => handleDownload(m)}
                    disabled={downloadingId === m.id}
                    style={[styles.miniBtn, { backgroundColor: t.success + '15', borderColor: t.success }]}
                  >
                    {downloadingId === m.id ? (
                      <ActivityIndicator size="small" color={t.success} />
                    ) : (
                      <>
                        <Ionicons name="download-outline" size={16} color={t.success} />
                        <Text style={{ color: t.success, fontWeight: '600', marginLeft: 4 }}>Download</Text>
                      </>
                    )}
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Floating Action Button */}
      <Pressable 
        onPress={() => router.push('/(faculty)/upload-material' as any)}
        style={[styles.fab, { backgroundColor: t.primary, bottom: insets.bottom + 50 }]}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 18, 
    borderWidth: 1 
  },
  title: { fontSize: 17, fontWeight: '700' },
  miniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
