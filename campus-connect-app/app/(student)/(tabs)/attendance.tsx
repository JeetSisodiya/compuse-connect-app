import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type AttendanceRecord = {
  id: number;
  subject_name: string;
  faculty_name: string;
  course_name: string;
  semester_number: number;
  date: string;
  status: boolean;
  lecture_session: number;
};

type SubjectStats = {
  name: string;
  faculty: string;
  present: number;
  total: number;
  percentage: number;
  records: AttendanceRecord[];
};

export default function StudentAttendance() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Detail Modal State
  const [selectedSubject, setSelectedSubject] = useState<SubjectStats | null>(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<AttendanceRecord[]>('/api/attendance/student/view/');
      setRecords(data);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load attendance.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    try { await load(); } finally { setRefreshing(false); }
  };

  const academicInfo = useMemo(() => {
    if (records.length === 0) return { course: '', sem: '' };
    return {
      course: records[0].course_name,
      sem: records[0].semester_number,
    };
  }, [records]);

  const stats = useMemo(() => {
    const present = records.filter(r => r.status).length;
    const total = records.length;
    const absent = total - present;
    const overall = total ? Math.round((present / total) * 100) : 0;
    
    const subjectsMap = new Map<string, SubjectStats>();
    records.forEach(r => {
      const cur = subjectsMap.get(r.subject_name) || {
        name: r.subject_name,
        faculty: r.faculty_name,
        present: 0,
        total: 0,
        percentage: 0,
        records: []
      };
      cur.total += 1;
      if (r.status) cur.present += 1;
      cur.records.push(r);
      subjectsMap.set(r.subject_name, cur);
    });

    const subjectList = Array.from(subjectsMap.values()).map(s => ({
      ...s,
      percentage: Math.round((s.present / s.total) * 100)
    })).sort((a, b) => b.percentage - a.percentage);

    return { present, absent, total, overall, subjectList };
  }, [records]);

  const renderSubjectCard = (s: SubjectStats, index: number) => {
    const colors = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];
    const color = colors[index % colors.length];
    
    return (
      <Pressable 
        key={s.name} 
        onPress={() => setSelectedSubject(s)}
        style={[styles.subjectCard, { backgroundColor: t.card, borderColor: t.border }]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.subjectName, { color: t.text }]}>{s.name}</Text>
            <Text style={{ color: t.textMuted, fontSize: 12 }}>{s.present} / {s.total} classes</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[styles.subjectPct, { color: color }]}>{s.percentage}%</Text>
            <View style={[styles.miniTrack, { backgroundColor: t.border }]}>
              <View style={[styles.miniFill, { width: `${s.percentage}%`, backgroundColor: color }]} />
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: t.background, justifyContent: 'center' }}>
        <ActivityIndicator color={t.primary} />
      </View>
    );
  }


  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 40,
        }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.screenTitle, { color: t.text }]}>My attendance</Text>
            <Text style={{ color: t.textMuted }}>
              {academicInfo.course} Sem {academicInfo.sem}
            </Text>
          </View>
        </View>

        {/* Overall Attendance Card */}
        <View style={[styles.overallCard, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.cardLabel, { color: t.textMuted }]}>OVERALL ATTENDANCE</Text>
          <View style={styles.overallMain}>
            <Text style={[styles.overallPct, { color: t.primary }]}>{stats.overall}%</Text>
            <Text style={{ color: t.textMuted, marginLeft: 12 }}>Min required: 75%</Text>
          </View>
          <View style={[styles.mainTrack, { backgroundColor: t.border }]}>
            <View style={[styles.mainFill, { width: `${stats.overall}%`, backgroundColor: t.primary }]} />
          </View>
          <View style={styles.overallBottom}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ color: stats.overall >= 75 ? t.success : t.danger, fontWeight: '600' }}>
                {stats.overall >= 75 ? 'Safe' : 'Warning'}
              </Text>
            </View>
            <Text style={{ color: t.textMuted }}>{stats.present} / {stats.total} classes</Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.grid}>
          {[
            { label: 'Present', val: stats.present, color: t.success },
            { label: 'Absent', val: stats.absent, color: t.danger },
            { label: 'Total', val: stats.total, color: '#f59e0b' },
          ].map(item => (
            <View key={item.label} style={[styles.gridItem, { backgroundColor: t.card, borderColor: t.border }]}>
              <Text style={[styles.gridVal, { color: item.color }]}>{item.val}</Text>
              <Text style={[styles.gridLabel, { color: t.textMuted }]}>{item.label}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: t.textMuted }]}>SUBJECT-WISE</Text>
        <View style={{ gap: 12 }}>
          {stats.subjectList.map((s, i) => renderSubjectCard(s, i))}
        </View>

      </ScrollView>

      {/* Subject Detail Modal */}
      <SubjectDetailModal 
        subject={selectedSubject} 
        onClose={() => setSelectedSubject(null)} 
        theme={t}
      />
    </View>
  );
}

function SubjectDetailModal({ subject, onClose, theme: t }: { subject: SubjectStats | null, onClose: () => void, theme: any }) {
  if (!subject) return null;

  const canMiss = Math.max(0, Math.floor(subject.present / 0.75 - subject.total));
  const needAttend = Math.max(0, Math.ceil((0.75 * subject.total - subject.present) / 0.25));

  // Proper Calendar Logic
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthName = now.toLocaleString('default', { month: 'long' }).toUpperCase();

  const firstDay = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)
  // Adjust first day for Monday start (0=Mon, 6=Sun)
  const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const attendanceMap = useMemo(() => {
    const map = new Map<string, boolean>();
    subject.records.forEach(r => {
      map.set(r.date, r.status);
    });
    return map;
  }, [subject.records]);

  const calendarDays = useMemo(() => {
    const cells = [];
    // Leading empty cells
    for (let i = 0; i < adjustedFirstDay; i++) cells.push(null);
    // Actual days
    for (let i = 1; i <= daysInMonth; i++) cells.push(i);
    return cells;
  }, [adjustedFirstDay, daysInMonth]);

  const getStatus = (day: number | null) => {
    if (!day) return 'none';
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const status = attendanceMap.get(dateStr);
    if (status === true) return 'present';
    if (status === false) return 'absent';
    return 'empty';
  };

  return (
    <Modal visible={!!subject} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: t.background }}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Pressable onPress={onClose} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={t.primary} />
            <Text style={{ color: t.primary, fontWeight: '600' }}>Overview</Text>
          </Pressable>

          <Text style={[styles.modalTitle, { color: t.text }]}>{subject.name}</Text>
          <Text style={{ color: t.textMuted }}>
            {subject.faculty} · {subject.records[0]?.course_name} Sem {subject.records[0]?.semester_number}
          </Text>

          <View style={[styles.detailHero, { backgroundColor: t.card, borderColor: t.border }]}>
             <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View>
                  <Text style={[styles.detailPct, { color: t.success }]}>{subject.percentage}%</Text>
                  <Text style={{ color: t.textMuted, marginTop: 4 }}>
                    {subject.present} present · {subject.total - subject.present} absent · {subject.total} total
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                   <View style={[styles.statusBadge, { backgroundColor: subject.percentage >= 75 ? '#22c55e22' : '#ef444422' }]}>
                      <Text style={{ color: subject.percentage >= 75 ? '#22c55e' : '#ef4444', fontWeight: '700' }}>
                        {subject.percentage >= 75 ? 'Safe' : 'Warning'}
                      </Text>
                   </View>
                </View>
             </View>
             <View style={[styles.mainTrack, { backgroundColor: t.border, marginTop: 20 }]}>
                <View style={[styles.mainFill, { width: `${subject.percentage}%`, backgroundColor: t.success }]} />
             </View>
          </View>

          <View style={styles.calendarHeader}>
            <Text style={{ color: t.textMuted, fontWeight: '700' }}>{monthName} {year}</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={[styles.miniDot, { backgroundColor: t.success }]} />
                <Text style={{ color: t.textMuted, fontSize: 11 }}>Present</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={[styles.miniDot, { backgroundColor: t.danger }]} />
                <Text style={{ color: t.textMuted, fontSize: 11 }}>Absent</Text>
              </View>
            </View>
          </View>

          <View style={[styles.calendarGrid, { backgroundColor: t.card, borderColor: t.border }]}>
            {['M','T','W','T','F','S','S'].map((d, index) => (
              <Text key={`${d}-${index}`} style={[styles.calDayHead, { color: t.textMuted }]}>{d}</Text>
            ))}
            {calendarDays.map((d, i) => {
              const status = getStatus(d);
              return (
                <View key={i} style={styles.calCellContainer}>
                  <View style={[
                    styles.calCell, 
                    status === 'present' && { backgroundColor: t.success },
                    status === 'absent' && { backgroundColor: t.danger },
                    status === 'empty' && { backgroundColor: t.border + '44' },
                    status === 'none' && { backgroundColor: 'transparent' },
                  ]}>
                    <Text style={{ 
                      color: status === 'empty' ? t.textMuted : status === 'none' ? 'transparent' : '#fff', 
                      fontWeight: '700', 
                      fontSize: 12 
                    }}>{d}</Text>
                  </View>
                </View>
              );
            })}
          </View>

        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  screenTitle: { fontSize: 24, fontWeight: '800' },
  overallCard: { borderRadius: 20, borderWidth: 1, padding: 20, marginBottom: 16 },
  cardLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  overallMain: { flexDirection: 'row', alignItems: 'baseline', marginTop: 12 },
  overallPct: { fontSize: 48, fontWeight: '800' },
  mainTrack: { height: 12, borderRadius: 6, marginTop: 16, overflow: 'hidden' },
  mainFill: { height: '100%', borderRadius: 6 },
  overallBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  grid: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  gridItem: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 12, alignItems: 'center' },
  gridVal: { fontSize: 20, fontWeight: '800' },
  gridLabel: { fontSize: 12, marginTop: 4 },
  sectionTitle: { fontSize: 13, fontWeight: '700', marginBottom: 12, letterSpacing: 0.5 },
  subjectCard: { padding: 16, borderRadius: 18, borderWidth: 1 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  subjectName: { fontSize: 16, fontWeight: '700' },
  subjectPct: { fontSize: 18, fontWeight: '800' },
  miniTrack: { width: 60, height: 4, borderRadius: 2, marginTop: 6, overflow: 'hidden' },
  miniFill: { height: '100%' },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 20 },
  modalTitle: { fontSize: 28, fontWeight: '800', marginBottom: 4 },
  detailHero: { padding: 20, borderRadius: 24, borderWidth: 1, marginTop: 20 },
  detailPct: { fontSize: 44, fontWeight: '800' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, marginBottom: 12 },
  miniDot: { width: 8, height: 8, borderRadius: 4 },
  calendarGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    padding: 12, 
    borderRadius: 20, 
    borderWidth: 1,
  },
  calDayHead: { width: '14.28%', textAlign: 'center', fontSize: 12, fontWeight: '700', marginBottom: 12 },
  calCellContainer: { width: '14.28%', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  calCell: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});
