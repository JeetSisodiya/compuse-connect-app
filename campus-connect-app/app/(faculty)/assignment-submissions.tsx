import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api, mediaAbsoluteUrl } from '@/lib/api';
import { formatShortDate } from '@/lib/dates';

type Submission = {
  id: number;
  student_name: string;
  file: string;
  submitted_at: string;
  status: string;
};

function statusColor(status: string, t: ReturnType<typeof useTheme>) {
  if (status === 'Accepted') return t.success;
  if (status === 'Rejected') return t.danger;
  return t.warning;
}

function statusIcon(status: string): React.ComponentProps<typeof Ionicons>['name'] {
  if (status === 'Accepted') return 'checkmark-circle';
  if (status === 'Rejected') return 'close-circle';
  return 'time-outline';
}

export default function AssignmentSubmissions() {
  const { id, title } = useLocalSearchParams<{ id: string; title: string }>();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState<Submission | null>(null);
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadSubmissions = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const { data } = await api.get<Submission[]>(`/api/assignments/faculty/submissions/${id}/`);
      setSubmissions(data);
    } catch (err) {
      console.error(err);
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadSubmissions().catch(() => undefined);
  }, [loadSubmissions]);

  const onRefresh = async () => {
    setRefreshing(true);
    try { await loadSubmissions(); } finally { setRefreshing(false); }
  };

  const openReview = (sub: Submission) => {
    setSelected(sub);
    setRemarks('');
    setModalVisible(true);
  };

  const updateStatus = async (newStatus: 'Accepted' | 'Rejected') => {
    if (!selected) return;
    setUpdating(true);
    try {
      await api.patch(`/api/assignments/faculty/submissions/${selected.id}/status/`, {
        status: newStatus,
        remarks: remarks.trim(),
      });
      Alert.alert('Updated', `Submission marked as ${newStatus}.`);
      setModalVisible(false);
      await loadSubmissions();
    } catch {
      Alert.alert('Error', 'Failed to update submission status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Stack.Screen options={{ title: title || 'Submissions' }} />
      
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {loading ? (
          <Text style={{ color: t.textMuted }}>Loading submissions...</Text>
        ) : submissions.length === 0 ? (
          <Text style={{ color: t.textMuted }}>No submissions yet.</Text>
        ) : (
          submissions.map((s) => {
            const sc = statusColor(s.status, t);
            return (
              <View key={s.id} style={[styles.subCard, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.studentName, { color: t.text }]}>{s.student_name}</Text>
                  <Text style={[styles.subDate, { color: t.textMuted }]}>
                    Submitted on {formatShortDate(s.submitted_at)}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: sc + '15', marginTop: 8 }]}>
                    <Ionicons name={statusIcon(s.status)} size={14} color={sc} />
                    <Text style={[styles.statusTxt, { color: sc }]}>{s.status}</Text>
                  </View>
                </View>

                <View style={{ gap: 8 }}>
                  {s.file ? (
                    <Pressable
                      onPress={() => {
                        const url = mediaAbsoluteUrl(s.file);
                        if (url) Linking.openURL(url);
                      }}
                      style={[styles.actionBtn, { borderColor: t.border }]}
                    >
                      <Ionicons name="document-attach-outline" size={18} color={t.primary} />
                      <Text style={{ color: t.primary, fontWeight: '600', fontSize: 13 }}>View File</Text>
                    </Pressable>
                  ) : null}
                  
                  <Pressable
                    onPress={() => openReview(s)}
                    style={[styles.reviewBtn, { backgroundColor: t.primary }]}
                  >
                    <Ionicons name="checkmark-done-outline" size={18} color={t.onPrimary} />
                    <Text style={{ color: t.onPrimary, fontWeight: '700', fontSize: 13 }}>Review</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Review Modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: t.card }]}>
            <Text style={[styles.modalTitle, { color: t.text }]}>Review Submission</Text>
            {selected ? (
              <>
                <Text style={[styles.modalSub, { color: t.textMuted }]}>
                  {selected.student_name} · Submitted {formatShortDate(selected.submitted_at)}
                </Text>

                {selected.file ? (
                  <Pressable
                    onPress={() => {
                      const url = mediaAbsoluteUrl(selected.file);
                      if (url) Linking.openURL(url);
                    }}
                    style={[styles.fileRow, { backgroundColor: t.background, borderColor: t.border }]}
                  >
                    <Ionicons name="document-attach-outline" size={20} color={t.primary} />
                    <Text style={{ color: t.primary, fontWeight: '600', flex: 1 }}>View submitted file</Text>
                    <Ionicons name="open-outline" size={18} color={t.primary} />
                  </Pressable>
                ) : null}

                <Text style={[styles.modalLabel, { color: t.textSecondary }]}>Remarks (optional)</Text>
                <TextInput
                  value={remarks}
                  onChangeText={setRemarks}
                  placeholder="Add feedback for the student..."
                  placeholderTextColor={t.textMuted}
                  multiline
                  style={[styles.remarksInput, { backgroundColor: t.background, color: t.text, borderColor: t.border }]}
                />
                <View style={styles.modalBtns}>
                  <Pressable
                    onPress={() => updateStatus('Rejected')}
                    disabled={updating}
                    style={[styles.rejectBtn, { borderColor: t.danger, opacity: updating ? 0.6 : 1 }]}
                  >
                    <Ionicons name="close-circle-outline" size={18} color={t.danger} />
                    <Text style={{ color: t.danger, fontWeight: '700' }}>Reject</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => updateStatus('Accepted')}
                    disabled={updating}
                    style={[styles.acceptBtn, { backgroundColor: t.success, opacity: updating ? 0.6 : 1 }]}
                  >
                    <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
                    <Text style={{ color: '#fff', fontWeight: '700' }}>Accept</Text>
                  </Pressable>
                </View>
                <Pressable
                  onPress={() => setModalVisible(false)}
                  style={[styles.cancelBtn, { borderColor: t.border }]}
                >
                  <Text style={{ color: t.textMuted, fontWeight: '700' }}>Cancel</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  subCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  studentName: { fontSize: 16, fontWeight: '700' },
  subDate: { fontSize: 12, marginTop: 2 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statusTxt: { fontSize: 12, fontWeight: '700' },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
  },
  reviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 10,
  },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  modalSub: { fontSize: 13, marginBottom: 12 },
  fileRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 16 },
  modalLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  remarksInput: { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 80, textAlignVertical: 'top', marginBottom: 16 },
  modalBtns: { flexDirection: 'row', gap: 12 },
  rejectBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, borderRadius: 12, borderWidth: 2 },
  acceptBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, borderRadius: 12 },
  cancelBtn: { height: 48, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
});
