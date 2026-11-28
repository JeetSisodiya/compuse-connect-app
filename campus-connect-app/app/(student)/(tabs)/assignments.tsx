import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { api, mediaAbsoluteUrl } from '@/lib/api';
import { formatError } from '@/lib/errors';
import { daysFromToday, formatShortDate } from '@/lib/dates';

type TabKey = 'pending' | 'submitted';

type AssignmentApi = {
  id: number;
  title: string;
  description: string;
  file: string | null;
  due_date: string;
  subject_name: string;
  faculty_name: string;
  submitted: boolean;
  submission_id: number | null;
  submission_status: 'Pending' | 'Accepted' | 'Rejected' | null;
  submission_remarks: string | null;
};

function duePillColor(days: number, t: ReturnType<typeof useTheme>) {
  if (days < 0) return t.danger;
  if (days === 0) return t.danger;
  if (days <= 2) return t.warning;
  return t.success;
}

function statusColor(status: string | null, t: ReturnType<typeof useTheme>) {
  if (status === 'Accepted') return t.success;
  if (status === 'Rejected') return t.danger;
  return t.warning; // Pending
}

function statusIcon(status: string | null): React.ComponentProps<typeof Ionicons>['name'] {
  if (status === 'Accepted') return 'checkmark-circle';
  if (status === 'Rejected') return 'close-circle';
  return 'time-outline';
}

export default function StudentAssignments() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>('pending');
  const [list, setList] = useState<AssignmentApi[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoadError(null);
      const { data } = await api.get<AssignmentApi[]>('/api/assignments/student/list/');
      setList(data);
    } catch (e: any) {
      setLoadError(formatError(e));
    }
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

  const filtered = useMemo(() => {
    if (tab === 'pending') {
      return list.filter((a) => !a.submitted);
    }
    return list.filter((a) => a.submitted);
  }, [list, tab]);

  const openFile = async (url: string | null) => {
    if (!url) return;
    try {
      const fullUrl = mediaAbsoluteUrl(url);
      if (fullUrl) {
        await WebBrowser.openBrowserAsync(encodeURI(fullUrl));
      }
    } catch (e) {
      Alert.alert('Error', 'Could not open viewer.');
    }
  };

  const downloadFile = async (assignment: AssignmentApi) => {
    if (!assignment.file) return;
    setDownloadingId(assignment.id);
    try {
      const fullUrl = mediaAbsoluteUrl(assignment.file);
      if (!fullUrl) throw new Error('Invalid URL');
      
      const encodedUrl = encodeURI(fullUrl);
      const fileName = assignment.file.split('/').pop() || 'assignment_attachment';
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
      
      const downloadResult = await FileSystem.downloadAsync(encodedUrl, fileUri);
      
      if (downloadResult.status === 200) {
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(downloadResult.uri);
        } else {
          await Linking.openURL(downloadResult.uri);
        }
      } else {
        Alert.alert('Error', 'Download failed.');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Could not download file.');
    } finally {
      setDownloadingId(null);
    }
  };

  const submitFile = async (assignmentId: number) => {
    const pick = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      type: '*/*',
    });
    if (pick.canceled || !pick.assets?.[0]) return;
    const file = pick.assets[0];
    setSubmittingId(assignmentId);
    try {
      const form = new FormData();
      form.append('assignment', String(assignmentId));
      form.append('file', {
        uri: file.uri,
        name: file.name ?? 'upload',
        type: file.mimeType ?? 'application/octet-stream',
      } as unknown as Blob);
      await api.post('/api/assignments/student/submit/', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Submitted', 'Your assignment was uploaded.');
      await load();
    } catch (e: unknown) {
      Alert.alert('Error', formatError(e));
    } finally {
      setSubmittingId(null);
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'pending', label: 'Pending' },
    { key: 'submitted', label: 'Submitted' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: insets.top + 16 }}>
      <Text style={[styles.screenTitle, { color: t.text, paddingHorizontal: 20 }]}>
        Assignments
      </Text>
      <View style={[styles.tabRow, { borderColor: t.border }]}>
        {tabs.map((x) => (
          <Pressable
            key={x.key}
            onPress={() => setTab(x.key)}
            style={[
              styles.tabBtn,
              tab === x.key && { borderBottomColor: t.primary, borderBottomWidth: 2 },
            ]}
          >
            <Text
              style={[
                styles.tabTxt,
                { color: tab === x.key ? t.primary : t.textMuted },
              ]}
            >
              {x.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loadError ? (
          <View style={{ backgroundColor: '#fee2e2', borderRadius: 12, padding: 14, marginBottom: 12 }}>
            <Text style={{ color: '#dc2626', fontWeight: '600' }}>Error loading assignments:</Text>
            <Text style={{ color: '#dc2626', marginTop: 4 }}>{loadError}</Text>
          </View>
        ) : null}
        {filtered.length === 0 ? (
          <Text style={{ color: t.textMuted }}>No assignments in this tab.</Text>
        ) : (
          filtered.map((a) => {
            const d = daysFromToday(a.due_date);
            const pillColor = duePillColor(d, t);
            const sColor = statusColor(a.submission_status, t);

            return (
              <View
                key={a.id}
                style={[
                  styles.card,
                  { backgroundColor: t.card, borderColor: t.border },
                ]}
              >
                <Text style={[styles.subj, { color: t.primary }]}>
                  {a.subject_name}
                </Text>
                <Text style={[styles.title, { color: t.text }]}>{a.title}</Text>
                <Text style={[styles.fac, { color: t.textMuted }]}>
                  {a.faculty_name}
                </Text>
                <View style={styles.rowBetween}>
                  <View
                    style={[
                      styles.duePill,
                      { backgroundColor: pillColor + '22' },
                    ]}
                  >
                    <Text style={[styles.dueTxt, { color: pillColor }]}>
                      Due {formatShortDate(a.due_date)}
                      {d === 0 ? ' · Today' : d === 1 ? ' · Tomorrow' : ''}
                    </Text>
                  </View>

                  {/* Status badge for submitted assignments */}
                  {tab === 'submitted' && a.submission_status ? (
                    <View style={[styles.statusPill, { backgroundColor: sColor + '22' }]}>
                      <Ionicons name={statusIcon(a.submission_status)} size={14} color={sColor} />
                      <Text style={[styles.statusTxt, { color: sColor }]}>
                        {a.submission_status}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Remarks from admin */}
                {tab === 'submitted' && a.submission_remarks ? (
                  <View style={[styles.remarksBox, { backgroundColor: t.card, borderColor: t.border }]}>
                    <Text style={[styles.remarksLabel, { color: t.textMuted }]}>Admin Remarks</Text>
                    <Text style={[styles.remarksText, { color: t.text }]}>{a.submission_remarks}</Text>
                  </View>
                ) : null}

                {/* File actions */}
                {a.file ? (
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                    <Pressable
                      onPress={() => openFile(a.file)}
                      style={[
                        styles.actionBtn,
                        { backgroundColor: t.primary + '15', borderColor: t.primary, borderWidth: 1 }
                      ]}
                    >
                      <Ionicons name="eye-outline" size={16} color={t.primary} />
                      <Text style={{ color: t.primary, fontWeight: '600', fontSize: 13 }}>Open</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => downloadFile(a)}
                      disabled={downloadingId === a.id}
                      style={[
                        styles.actionBtn,
                        { backgroundColor: t.success + '15', borderColor: t.success, borderWidth: 1 }
                      ]}
                    >
                      {downloadingId === a.id ? (
                        <ActivityIndicator size="small" color={t.success} />
                      ) : (
                        <>
                          <Ionicons name="download-outline" size={16} color={t.success} />
                          <Text style={{ color: t.success, fontWeight: '600', fontSize: 13 }}>Download</Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                ) : null}

                {tab === 'pending' ? (
                  <Pressable
                    onPress={() => submitFile(a.id)}
                    disabled={submittingId === a.id}
                    style={[
                      styles.submitBtn,
                      { backgroundColor: t.primary, opacity: submittingId === a.id ? 0.7 : 1 },
                    ]}
                  >
                    <Text style={{ color: t.onPrimary, fontWeight: '600' }}>
                      {submittingId === a.id ? 'Uploading…' : 'Submit now'}
                    </Text>
                    <Ionicons name="cloud-upload-outline" size={18} color={t.onPrimary} />
                  </Pressable>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenTitle: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  tabRow: { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 8 },
  tabBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabTxt: { fontSize: 14, fontWeight: '600' },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  subj: { fontSize: 13, fontWeight: '600' },
  title: { fontSize: 17, fontWeight: '700', marginTop: 4 },
  fac: { fontSize: 13, marginTop: 4 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  duePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  dueTxt: { fontSize: 12, fontWeight: '600' },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusTxt: { fontSize: 12, fontWeight: '700' },
  remarksBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  remarksLabel: { fontSize: 11, fontWeight: '600', marginBottom: 4 },
  remarksText: { fontSize: 13 },
  submitBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: 10,
  },
});
