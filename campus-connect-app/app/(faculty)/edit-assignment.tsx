import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';
import { toLocalIsoDate } from '@/lib/dates';

export default function EditAssignment() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [file, setFile] = useState<DocumentPicker.DocumentPickerResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        const { data } = await api.get(`/api/assignments/faculty/assignments/${id}/`);
        setTitle(data.title);
        setDescription(data.description || '');
        if (data.due_date) {
          setDueDate(new Date(data.due_date));
        }
      } catch (error) {
        Alert.alert('Error', formatError(error));
        router.back();
      } finally {
        setLoading(false);
      }
    };
    fetchAssignment();
  }, [id]);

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

  const update = async () => {
    if (!title.trim()) {
      Alert.alert('Validation', 'Title is required.');
      return;
    }

    setUpdating(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('due_date', toLocalIsoDate(dueDate));

      if (file && !file.canceled) {
        const fileAsset = file.assets[0];
        formData.append('file', {
          uri: fileAsset.uri,
          name: fileAsset.name || 'file',
          type: fileAsset.mimeType || 'application/octet-stream',
        } as any);
      }

      await api.patch(`/api/assignments/faculty/assignments/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      Alert.alert('Success', 'Assignment updated successfully.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      console.error(error);
      Alert.alert('Error', formatError(error));
    } finally {
      setUpdating(false);
    }
  };

  const remove = async () => {
    Alert.alert('Delete Assignment', 'Are you sure you want to delete this assignment permanently?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await api.delete(`/api/assignments/faculty/assignments/${id}//`);
            router.back();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete assignment.');
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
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
      <View style={{ paddingTop: insets.top + -16 }} />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Assignment Title</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Title"
              placeholderTextColor={t.textMuted}
              style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text, flex: 1 }]}
            />
            <Pressable
              onPress={remove}
              disabled={deleting}
              style={[styles.deleteBtn, { borderColor: t.danger }]}
            >
              {deleting ? (
                <ActivityIndicator size="small" color={t.danger} />
              ) : (
                <Ionicons name="trash-outline" size={24} color={t.danger} />
              )}
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            placeholder="Details..."
            placeholderTextColor={t.textMuted}
            style={[styles.area, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Due Date</Text>
          <Pressable
            onPress={() => setShowDatePicker(true)}
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, justifyContent: 'center' }]}
          >
            <Text style={{ color: t.text }}>{dueDate.toDateString()}</Text>
          </Pressable>
          {showDatePicker && (
            <DateTimePicker
              value={dueDate}
              mode="date"
              display="default"
              onChange={(event, date) => {
                setShowDatePicker(false);
                if (date) setDueDate(date);
              }}
            />
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Update File (Optional)</Text>
          <Pressable
            onPress={pickDocument}
            style={[styles.fileBtn, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <Ionicons name="document-attach-outline" size={24} color={t.primary} />
            <Text style={{ color: t.text, marginLeft: 12, flex: 1 }} numberOfLines={1}>
              {file && !file.canceled ? file.assets[0].name : 'Choose new file...'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={update}
          disabled={updating}
          style={[styles.btn, { backgroundColor: t.primary, opacity: updating ? 0.7 : 1 }]}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
            {updating ? 'Updating...' : 'Save Changes'}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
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
  deleteBtn: {
    width: 50,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn: { height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
});
