import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

type Subject = {
  id: number;
  subject_name: string;
  semester_number: number;
};

export default function UploadMaterial() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<DocumentPicker.DocumentPickerResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const { data } = await api.get<Subject[]>('/api/academics/faculty/subjects/');
        setSubjects(data);
      } catch (error) {
        Alert.alert('Error', 'Failed to load assigned subjects.');
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      if (!result.canceled) {
        setFile(result);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to pick document.');
    }
  };

  const upload = async () => {
    if (!selectedSubject || !title.trim() || !file || file.canceled) {
      Alert.alert('Validation', 'Please select a subject, provide a title, and pick a file.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('subject', selectedSubject.toString());
      
      const fileAsset = file.assets[0];
      formData.append('file', {
        uri: fileAsset.uri,
        name: fileAsset.name || 'file',
        type: fileAsset.mimeType || 'application/octet-stream',
      } as any);

      await api.post('/api/academics/materials/upload/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      Alert.alert('Success', 'Study material uploaded successfully.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      console.error(error);
      Alert.alert('Error', formatError(error));
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: t.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={t.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <View style={{ paddingTop: insets.top + -15 }} />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Select Subject</Text>
          <View style={{ gap: 8, marginTop: 8 }}>
            {subjects.map((s) => (
              <Pressable
                key={s.id}
                onPress={() => setSelectedSubject(s.id)}
                style={[
                  styles.choice,
                  {
                    backgroundColor: selectedSubject === s.id ? t.primary : t.card,
                    borderColor: selectedSubject === s.id ? t.primary : t.border,
                  },
                ]}
              >
                <Text style={{ color: selectedSubject === s.id ? '#fff' : t.text, fontWeight: '600' }}>
                  {s.subject_name} (Sem {s.semester_number})
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Material Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Unit 1 Notes"
            placeholderTextColor={t.textMuted}
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Description (Optional)</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            placeholder="Additional details..."
            placeholderTextColor={t.textMuted}
            style={[styles.area, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>File</Text>
          <Pressable
            onPress={pickDocument}
            style={[styles.fileBtn, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <Ionicons name="document-attach-outline" size={24} color={t.primary} />
            <Text style={{ color: t.text, marginLeft: 12, flex: 1 }} numberOfLines={1}>
              {file && !file.canceled ? file.assets[0].name : 'Choose a file...'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={upload}
          disabled={uploading}
          style={[styles.btn, { backgroundColor: t.primary, opacity: uploading ? 0.7 : 1 }]}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
            {uploading ? 'Uploading...' : 'Publish Material'}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  choice: { padding: 16, borderRadius: 12, borderWidth: 1 },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16 },
  area: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, minHeight: 100, textAlignVertical: 'top' },
  fileBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 12, 
    borderWidth: 1,
    borderStyle: 'dashed'
  },
  btn: { height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
});
