import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView,
  StyleSheet, Text, View, RefreshControl
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api, mediaAbsoluteUrl } from '@/lib/api';

type Material = {
  id: number;
  title: string;
  file: string;
  description: string;
  uploaded_at: string;
};

export default function MaterialList() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { subject_id, subject_name } = useLocalSearchParams();
  
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const load = async () => {
    try {
      const { data } = await api.get<Material[]>(`/api/academics/materials/list/?subject_id=${subject_id}`);
      setMaterials(data);
    } catch (error) {
      console.error('Failed to load materials:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, [subject_id]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const handleOpen = async (url: string) => {
    try {
      const fullUrl = mediaAbsoluteUrl(url);
      if (fullUrl) {
        const encodedUrl = encodeURI(fullUrl);
        await WebBrowser.openBrowserAsync(encodedUrl);
      }
    } catch (error) {
      console.error('Open error:', error);
      Alert.alert('Error', 'Could not open the viewer.');
    }
  };

  const handleDownload = async (material: Material) => {
    setDownloadingId(material.id);
    try {
      const fullUrl = mediaAbsoluteUrl(material.file);
      console.log('Downloading from:', fullUrl);
      if (!fullUrl) throw new Error('Invalid URL');
      
      const encodedUrl = encodeURI(fullUrl);
      const fileName = material.file.split('/').pop() || 'downloaded_file';
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
      
      const downloadResult = await FileSystem.downloadAsync(encodedUrl, fileUri);
      console.log('Download result:', downloadResult);
      
      if (downloadResult.status === 200) {
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(downloadResult.uri, {
            mimeType: downloadResult.headers['content-type'] || 'application/octet-stream',
            dialogTitle: `Download ${material.title}`,
          });
        } else {
          Alert.alert('Success', 'File downloaded successfully.');
        }
      } else {
        Alert.alert('Error', `Download failed (Status: ${downloadResult.status}).`);
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Error', 'An error occurred during download.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <View style={{ paddingHorizontal: 20, paddingTop: insets.top + -15}}></View>

      {loading && !refreshing ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
      ) : (
        <ScrollView 
          contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 100 }}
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
                {m.description ? (
                  <Text style={{ color: t.textSecondary, marginTop: 4, fontSize: 13 }}>{m.description}</Text>
                ) : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
                  <Ionicons name="time-outline" size={14} color={t.textMuted} />
                  <Text style={{ color: t.textMuted, fontSize: 12, marginLeft: 4 }}>
                    {new Date(m.uploaded_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 16, borderTopWidth: 1, borderTopColor: t.border, paddingTop: 16 }}>
                <Pressable 
                  onPress={() => handleOpen(m.file)}
                  style={[styles.actionBtn, { backgroundColor: t.primary + '15', borderColor: t.primary }]}
                >
                  <Ionicons name="eye-outline" size={20} color={t.primary} />
                  <Text style={{ color: t.primary, fontWeight: '700', marginLeft: 6 }}>Open</Text>
                </Pressable>
                
                <Pressable 
                  onPress={() => handleDownload(m)}
                  disabled={downloadingId === m.id}
                  style={[styles.actionBtn, { backgroundColor: t.success + '15', borderColor: t.success }]}
                >
                  {downloadingId === m.id ? (
                    <ActivityIndicator size="small" color={t.success} />
                  ) : (
                    <>
                      <Ionicons name="download-outline" size={20} color={t.success} />
                      <Text style={{ color: t.success, fontWeight: '700', marginLeft: 6 }}>Download</Text>
                    </>
                  )}
                </Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 24, fontWeight: '800' },
  card: { 
    padding: 16, 
    borderRadius: 20, 
    borderWidth: 1 
  },
  title: { fontSize: 17, fontWeight: '700' },
  actionBtn: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    height: 44, 
    borderRadius: 12, 
    borderWidth: 1 
  },
});
