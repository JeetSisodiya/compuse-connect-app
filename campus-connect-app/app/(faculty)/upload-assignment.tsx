import DateTimePicker from '@react-native-community/datetimepicker';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { toLocalIsoDate } from '@/lib/dates';

type Sub = { id: number; subject_name: string; semester_id: number };

export default function UploadAssignment() {
  const t = useTheme();
  const router = useRouter();
  const [subjects, setSubjects] = useState<Sub[]>([]);
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [due, setDue] = useState(new Date(Date.now() + 86400000 * 7));
  const [showDue, setShowDue] = useState(false);
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const { data } = await api.get<Sub[]>('/api/academics/faculty/subjects/');
    setSubjects(data);
    if (data.length) setSubjectId(data[0].id);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const pickFile = async () => {
    const r = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (!r.canceled && r.assets?.[0]) setFile(r.assets[0]);
  };

  const submit = async () => {
    const sub = subjects.find((s) => s.id === subjectId);
    if (!sub || !title.trim()) {
      Alert.alert('Validation', 'Subject and title are required.');
      return;
    }
    setLoading(true);
    try {
      const form = new FormData();
      form.append('subject', String(sub.id));
      form.append('semester', String(sub.semester_id));
      form.append('title', title.trim());
      form.append('description', description.trim());
      form.append('due_date', toLocalIsoDate(due));
      if (file) {
        form.append('file', {
          uri: file.uri,
          name: file.name ?? 'file',
          type: file.mimeType ?? 'application/octet-stream',
        } as unknown as Blob);
      }
      await api.post('/api/assignments/faculty/upload/', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Success', 'Assignment uploaded.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Error', 'Upload failed. Ensure a file is attached if the server requires it.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.background }} contentContainerStyle={{ padding: 20 }}>
      <Text style={[styles.lbl, { color: t.textSecondary }]}>Subject</Text>
      <ScrollView horizontal style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {subjects.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => setSubjectId(s.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: subjectId === s.id ? t.primary : t.card,
                  borderColor: t.border,
                },
              ]}
            >
              <Text style={{ color: subjectId === s.id ? t.onPrimary : t.text }}>{s.subject_name}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
      />

      <Text style={[styles.lbl, { color: t.textSecondary, marginTop: 12 }]}>Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        multiline
        style={[
          styles.area,
          { backgroundColor: t.card, borderColor: t.border, color: t.text },
        ]}
      />

      <Text style={[styles.lbl, { color: t.textSecondary, marginTop: 12 }]}>Due date</Text>
      <Pressable
        onPress={() => setShowDue(true)}
        style={[styles.inp, { backgroundColor: t.card, borderColor: t.border }]}
      >
        <Text style={{ color: t.text }}>{toLocalIsoDate(due)}</Text>
      </Pressable>
      {showDue ? (
        <DateTimePicker
          value={due}
          mode="date"
          onChange={(_, d) => {
            if (Platform.OS === 'android') setShowDue(false);
            if (d) setDue(d);
          }}
        />
      ) : null}


      <Pressable
        onPress={pickFile}
        style={[styles.fileBtn, { borderColor: t.primary }]}
      >
        <Text style={{ color: t.primary, fontWeight: '600' }}>
          {file ? file.name : 'Attach file (optional)'}
        </Text>
      </Pressable>

      <Pressable
        onPress={submit}
        disabled={loading}
        style={[styles.submit, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
      >
        <Text style={{ color: t.onPrimary, fontWeight: '700' }}>
          {loading ? 'Submitting…' : 'Publish assignment'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  area: { borderWidth: 1, borderRadius: 12, minHeight: 100, padding: 12, textAlignVertical: 'top' },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  fileBtn: { marginTop: 16, borderWidth: 2, borderRadius: 12, padding: 14, alignItems: 'center' },
  submit: { marginTop: 24, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
