import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type AttendanceRecord = {
  id: number;
  student: number;
  student_name: string;
  student_roll: string;
  subject: number;
  subject_name: string;
  semester: number;
  semester_number: number;
  course_name: string;
  date: string;
  status: boolean;
  lecture_session: number;
};

type Subject = { id: number; subject_name: string; course_id: number; course_name: string };
type Semester = { id: number; semester_number: number; course_id: number; course_name: string };

export default function ManageAttendance() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchRoll, setSearchRoll] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [subjRes, semRes] = await Promise.all([
        api.get<Subject[]>('/api/academics/subjects/'),
        api.get<Semester[]>('/api/academics/semesters/'),
      ]);
      setSubjects(subjRes.data);
      setSemesters(semRes.data);
    } catch (e) {
      console.error('Failed to load filter metadata', e);
    }
  }, []);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (searchRoll) params.roll_no = searchRoll;
      if (selectedDate) params.date = selectedDate.toISOString().split('T')[0];
      if (selectedSubject) params.subject_id = selectedSubject;
      if (selectedSemester) params.semester_id = selectedSemester;
      
      const { data } = await api.get<AttendanceRecord[]>('/api/attendance/admin/list/', { params });
      setRecords(data);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load attendance records.');
    } finally { setLoading(false); }
  }, [searchRoll, selectedDate, selectedSubject, selectedSemester]);

  useEffect(() => {
    loadData().catch(() => undefined);
  }, [loadData]);

  useEffect(() => {
    loadRecords().catch(() => undefined);
  }, [loadRecords]);

  // Dependent Filter Logic
  const filteredSemesters = selectedSubject 
    ? semesters.filter(sem => sem.course_id === subjects.find(s => s.id === selectedSubject)?.course_id)
    : [];

  useEffect(() => {
    // Reset semester if it's no longer in the filtered list
    if (selectedSemester && !filteredSemesters.some(s => s.id === selectedSemester)) {
      setSelectedSemester(null);
    }
  }, [selectedSubject, filteredSemesters, selectedSemester]);

  const toggleStatus = async (record: AttendanceRecord) => {
    try {
      const { data } = await api.patch(`/api/attendance/admin/${record.id}/`, {
        status: !record.status
      });
      setRecords(prev => prev.map(r => r.id === record.id ? { ...r, status: data.status } : r));
    } catch {
      Alert.alert('Error', 'Failed to update status.');
    }
  };

  const remove = (record: AttendanceRecord) => {
    Alert.alert('Delete', `Remove attendance for ${record.student_name} on ${record.date}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/api/attendance/admin/${record.id}/`);
            setRecords(prev => prev.filter(r => r.id !== record.id));
          } catch {
            Alert.alert('Error', 'Could not delete.');
          }
        },
      },
    ]);
  };

  const clearFilters = () => {
    setSearchRoll('');
    setSelectedDate(null);
    setSelectedSubject(null);
    setSelectedSemester(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: 12 }}>
      <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: t.textMuted, fontSize: 13, fontWeight: '600' }}>FILTER LOGS</Text>
          <Pressable onPress={clearFilters}>
            <Text style={{ color: t.primary, fontWeight: '600' }}>Reset</Text>
          </Pressable>
        </View>
        
        <View style={{ gap: 8, marginTop: 12 }}>
          {/* Roll No Search */}
          <View style={[styles.searchBar, { backgroundColor: t.card, borderColor: t.border }]}>
            <Ionicons name="search-outline" size={18} color={t.textMuted} />
            <TextInput
              value={searchRoll}
              onChangeText={setSearchRoll}
              placeholder="Search Roll No…"
              placeholderTextColor={t.textMuted}
              style={{ flex: 1, color: t.text, marginLeft: 8 }}
            />
          </View>
          
          {/* Date Picker */}
          <Pressable
            onPress={() => setShowDatePicker(true)}
            style={[styles.searchBar, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <Ionicons name="calendar-outline" size={18} color={t.textMuted} />
            <Text style={{ flex: 1, color: selectedDate ? t.text : t.textMuted, marginLeft: 8 }}>
              {selectedDate ? selectedDate.toLocaleDateString() : 'Select Date…'}
            </Text>
            {selectedDate && (
              <Pressable onPress={() => setSelectedDate(null)}>
                <Ionicons name="close-circle" size={18} color={t.textMuted} />
              </Pressable>
            )}
          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={selectedDate || new Date()}
              mode="date"
              display="default"
              onChange={(event, date) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (date) setSelectedDate(date);
              }}
            />
          )}

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {/* Subject Picker */}
            <View style={[styles.pickerContainer, { flex: 1, backgroundColor: t.card, borderColor: t.border }]}>
              <Picker
                selectedValue={selectedSubject}
                onValueChange={(val) => setSelectedSubject(val)}
                style={{ color: t.text }}
                dropdownIconColor={t.text}
              >
                <Picker.Item label="All Subjects" value={null} />
                {subjects.map(s => (
                  <Picker.Item key={s.id} label={`${s.subject_name} (${s.course_name})`} value={s.id} />
                ))}
              </Picker>
            </View>

            {/* Semester Picker (Dependent) */}
            <View style={[
              styles.pickerContainer, 
              { 
                flex: 1, 
                backgroundColor: t.card, 
                borderColor: t.border,
                opacity: filteredSemesters.length > 0 ? 1 : 0.5 
              }
            ]}>
              <Picker
                selectedValue={selectedSemester}
                onValueChange={(val) => setSelectedSemester(val)}
                style={{ color: t.text }}
                dropdownIconColor={t.text}
                enabled={filteredSemesters.length > 0}
              >
                <Picker.Item label={selectedSubject ? "Select Semester" : "---"} value={null} />
                {filteredSemesters.map(s => (
                  <Picker.Item key={s.id} label={`Sem ${s.semester_number}`} value={s.id} />
                ))}
              </Picker>
            </View>
          </View>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={t.primary} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0, gap: 12, paddingBottom: Math.max(insets.bottom, 20) }}>
          {records.length === 0 && (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Ionicons name="search-outline" size={48} color={t.textMuted} />
              <Text style={{ color: t.textMuted, marginTop: 12 }}>
                No attendance records found.
              </Text>
            </View>
          )}
          {records.map((r) => (
            <View key={r.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: t.text }]}>{r.student_name}</Text>
                <Text style={{ color: t.textMuted, fontSize: 13, marginTop: 2 }}>
                  {r.student_roll} · {r.subject_name}
                </Text>
                <Text style={{ color: t.textSecondary, fontSize: 13, marginTop: 2 }}>
                  {r.date} · Session {r.lecture_session} · Sem {r.semester_number}
                </Text>
              </View>
              
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Pressable 
                  onPress={() => toggleStatus(r)}
                  style={[
                    styles.statusBadge, 
                    { backgroundColor: r.status ? '#22c55e22' : '#ef444422' }
                  ]}
                >
                  <Text style={{ color: r.status ? '#16a34a' : '#dc2626', fontWeight: '700', fontSize: 12 }}>
                    {r.status ? 'PRESENT' : 'ABSENT'}
                  </Text>
                </Pressable>
                
                <Pressable onPress={() => remove(r)} style={styles.iconBtn}>
                  <Ionicons name="trash-outline" size={20} color="#ef4444" />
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
  header: { fontSize: 22, fontWeight: '700' },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 46 },
  pickerContainer: { borderWidth: 1, borderRadius: 12, height: 46, justifyContent: 'center', overflow: 'hidden' },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1, gap: 12 },
  title: { fontSize: 16, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  iconBtn: { padding: 8 },
});
