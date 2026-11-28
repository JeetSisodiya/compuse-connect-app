import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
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
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

type SubmissionStatus = 'Pending' | 'Accepted' | 'Rejected';

type Submission = {
  id: number;
  assignment_title: string;
  subject_name: string;
  student_name: string;
  file: string | null;
  file_url: string | null;
  submitted_at: string;
  status: SubmissionStatus;
  remarks: string;
};

function statusColor(status: SubmissionStatus, t: ReturnType<typeof useTheme>) {
  if (status === 'Accepted') return t.success;
  if (status === 'Rejected') return t.danger;
  return t.warning;
}

function statusIcon(status: SubmissionStatus): React.ComponentProps<typeof Ionicons>['name'] {
  if (status === 'Accepted') return 'checkmark-circle';
  if (status === 'Rejected') return 'close-circle';
  return 'time-outline';
}

type FilterKey = 'All' | 'Pending' | 'Accepted' | 'Rejected';

export default function AdminSubmissions() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterKey>('All');
  const [loadError, setLoadError] = useState<string | null>(null);
  // View state: 'assignments' | 'submissions'
  const [view, setView] = useState<'assignments' | 'submissions'>('assignments');
  const [selectedAsg, setSelectedAsg] = useState<{ title: string; subject: string } | null>(null);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState<Submission | null>(null);
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoadError(null);
      const { data } = await api.get<Submission[]>('/api/assignments/admin/submissions/');
      setSubmissions(data);
    } catch (e: any) {
      setLoadError(formatError(e));
    }
  }, []);

  const assignments = useMemo(() => {
    const groups: Record<string, { title: string; subject: string; total: number; pending: number }> = {};
    submissions.forEach(s => {
      const key = `${s.assignment_title}-${s.subject_name}`;
      if (!groups[key]) {
        groups[key] = { title: s.assignment_title, subject: s.subject_name, total: 0, pending: 0 };
      }
      groups[key].total++;
      if (s.status === 'Pending') groups[key].pending++;
    });
    return Object.values(groups).sort((a, b) => a.title.localeCompare(b.title));
  }, [submissions]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    try { await load(); } finally { setRefreshing(false); }
  };

  const openReview = (s: Submission) => {
    setSelected(s);
    setRemarks(s.remarks ?? '');
    setModalVisible(true);
  };

  const updateStatus = async (newStatus: 'Accepted' | 'Rejected') => {
    if (!selected) return;
    setUpdating(true);
    try {
      await api.patch(`/api/assignments/admin/submissions/${selected.id}/status/`, {
        status: newStatus,
        remarks: remarks.trim(),
      });
      Alert.alert('Updated', `Submission marked as ${newStatus}.`);
      setModalVisible(false);
      await load();
    } catch (e: any) {
      Alert.alert('Error', formatError(e));
    } finally {
      setUpdating(false);
    }
  };

  const filtered = submissions.filter(s => {
    const matchAsg = !selectedAsg || (s.assignment_title === selectedAsg.title && s.subject_name === selectedAsg.subject);
    const matchFilter = filter === 'All' || s.status === filter;
    return matchAsg && matchFilter;
  });

  const filters: FilterKey[] = ['All', 'Pending', 'Accepted', 'Rejected'];

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: insets.top + -15 }}>
      {/* Filter tabs - only show in submissions view */}
      {view === 'submissions' && (
        <View style={[styles.tabs, { borderColor: t.border }]}>
          {filters.map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.tab,
                filter === f && { borderBottomColor: t.primary, borderBottomWidth: 2 },
              ]}
            >
              <Text style={{ color: filter === f ? t.primary : t.textMuted, fontWeight: '600' }}>
                {f}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {loadError ? (
          <View style={{ backgroundColor: '#fee2e2', borderRadius: 12, padding: 14, marginBottom: 12 }}>
            <Text style={{ color: '#dc2626', fontWeight: '600' }}>Error: {loadError}</Text>
          </View>
        ) : null}

        {view === 'assignments' ? (
          /* ASSIGNMENTS LIST VIEW */
          assignments.length === 0 ? (
            <Text style={{ color: t.textMuted, textAlign: 'center', marginTop: 40 }}>No assignments found.</Text>
          ) : (
            assignments.map((asg, idx) => (
              <Pressable
                key={idx}
                onPress={() => { setSelectedAsg(asg); setView('submissions'); }}
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.8 : 1, flexDirection: 'row', alignItems: 'center' }
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.assignTitle, { color: t.text }]}>{asg.title}</Text>
                  <Text style={[styles.subjectTxt, { color: t.primary }]}>{asg.subject}</Text>
                  <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
                    <Text style={{ fontSize: 12, color: t.textMuted }}>
                      {asg.total} Total
                    </Text>
                    {asg.pending > 0 && (
                      <Text style={{ fontSize: 12, color: t.warning, fontWeight: '600' }}>
                        {asg.pending} Pending
                      </Text>
                    )}
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={t.textMuted} />
              </Pressable>
            ))
          )
        ) : (
          /* SUBMISSIONS DETAIL VIEW */
          filtered.length === 0 ? (
            <Text style={{ color: t.textMuted, textAlign: 'center', marginTop: 40 }}>No submissions found for this filter.</Text>
          ) : (
            filtered.map((s) => {
              const sc = statusColor(s.status, t);
              return (
                <View key={s.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
                  {/* Header row */}
                  <View style={styles.cardHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.assignTitle, { color: t.text }]} numberOfLines={1}>{s.student_name}</Text>
                      <Text style={{ color: t.textMuted, fontSize: 12 }}>
                        Submitted: {new Date(s.submitted_at).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: sc + '22' }]}>
                      <Ionicons name={statusIcon(s.status)} size={14} color={sc} />
                      <Text style={[styles.statusTxt, { color: sc }]}>{s.status}</Text>
                    </View>
                  </View>

                  {s.remarks ? (
                    <View style={[styles.remarksBox, { borderColor: t.border }]}>
                      <Text style={[styles.remarksLabel, { color: t.textMuted }]}>Remarks</Text>
                      <Text style={[styles.remarksText, { color: t.text }]}>{s.remarks}</Text>
                    </View>
                  ) : null}

                  <View style={styles.actionRow}>
                    {s.file_url ? (
                      <Pressable
                        onPress={() => Linking.openURL(s.file_url!)}
                        style={[styles.actionBtn, { borderColor: t.border, flex: 1 }]}
                      >
                        <Ionicons name="document-attach-outline" size={15} color={t.primary} />
                        <Text style={{ color: t.primary, fontWeight: '600', fontSize: 13 }}>View File</Text>
                      </Pressable>
                    ) : null}

                    <Pressable
                      onPress={() => openReview(s)}
                      style={[styles.reviewBtn, { backgroundColor: t.primary, flex: 1 }]}
                    >
                      <Ionicons name="checkmark-done-outline" size={15} color={t.onPrimary} />
                      <Text style={{ color: t.onPrimary, fontWeight: '700', fontSize: 13 }}>Review</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )
        )}
      </ScrollView>

      {/* Review Modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <Pressable style={[styles.modalSheet, { backgroundColor: t.card }]} onPress={() => {}}>
            <Text style={[styles.modalTitle, { color: t.text }]}>Review Submission</Text>
            {selected ? (
              <>
                <Text style={[styles.modalSub, { color: t.textMuted }]}>
                  {selected.student_name} · {selected.assignment_title}
                </Text>
                <Text style={[styles.modalLabel, { color: t.textSecondary }]}>Remarks (optional)</Text>
                <TextInput
                  value={remarks}
                  onChangeText={setRemarks}
                  placeholder="Add a note for the student..."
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
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  card: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 6 },
  assignTitle: { fontSize: 15, fontWeight: '700' },
  subjectTxt: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusTxt: { fontSize: 12, fontWeight: '700' },
  studentTxt: { fontSize: 13, marginTop: 2 },
  dateTxt: { fontSize: 12, marginTop: 2 },
  remarksBox: { marginTop: 8, padding: 10, borderRadius: 8, borderWidth: 1 },
  remarksLabel: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  remarksText: { fontSize: 13 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 38, borderRadius: 8, borderWidth: 1 },
  reviewBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 38, borderRadius: 8 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  modalSub: { fontSize: 13, marginBottom: 16 },
  modalLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  remarksInput: { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 80, textAlignVertical: 'top', marginBottom: 16 },
  modalBtns: { flexDirection: 'row', gap: 12 },
  rejectBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, borderRadius: 12, borderWidth: 2 },
  acceptBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, borderRadius: 12 },
  cancelBtn: { height: 48, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
});
