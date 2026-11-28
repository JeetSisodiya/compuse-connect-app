import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';
import { toLocalIsoDate } from '@/lib/dates';

type StudentItem = {
  id: number; name: string; username: string; email: string;
  roll_no: string; course_id: number; course_name: string;
  current_semester: number | null;
  current_semester_id: number | null;
  gender: string; contact_number: string | null; date_of_birth: string | null;
  blood_group: string | null; address: string | null;
};

type Semester = {
  id: number;
  semester_number: number;
  course_id: number;
};

type Course = {
  id: number;
  course_name: string;
};

export default function EditStudent() {
  const { id } = useLocalSearchParams();
  const t = useTheme();
  const router = useRouter();
  const isInitialLoad = useRef(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [address, setAddress] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [showDob, setShowDob] = useState(false);

  const [courseId, setCourseId] = useState<number | null>(null);
  const [gender, setGender] = useState('Not Specified');
  const [courses, setCourses] = useState<Course[]>([]);
  const [allSemesters, setAllSemesters] = useState<Semester[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<StudentItem>(`/api/academics/students/${id}/`);
      const parts = data.name.split(' ');
      setFirstName(parts[0] ?? '');
      setLastName(parts.slice(1).join(' '));
      setUsername(data.username);
      setEmail(data.email);
      setRollNo(data.roll_no);
      setContactNumber(data.contact_number || '');
      setBloodGroup(data.blood_group || '');
      setAddress(data.address || '');
      setDateOfBirth(data.date_of_birth ? new Date(data.date_of_birth) : null);

      // Fetch all courses and semesters
      const [courseRes, semRes] = await Promise.all([
        api.get<Course[]>('/api/academics/courses/'),
        api.get<Semester[]>('/api/academics/semesters/')
      ]);
      
      setCourses(courseRes.data);
      setAllSemesters(semRes.data);
      setCourseId(data.course_id);
      setGender(data.gender || 'Not Specified');
      setSelectedSemesterId(data.current_semester_id);
      setSemesters(semRes.data.filter(s => s.course_id === data.course_id));

    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to load student details');
      router.back();
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  // Update filtered semesters when course changes
  useEffect(() => {
    if (courseId !== null && allSemesters.length > 0) {
      const filtered = allSemesters.filter(s => s.course_id === courseId);
      setSemesters(filtered);
      
      // Only reset selected semester if it's NOT the initial load
      if (!isInitialLoad.current) {
        if (selectedSemesterId && !filtered.some(s => s.id === selectedSemesterId)) {
          setSelectedSemesterId(null);
        }
      } else {
        // After the first run with data, we consider initial load complete
        isInitialLoad.current = false;
      }
    } else {
      setSemesters([]);
    }
  }, [courseId, allSemesters]);

  const save = async () => {
    if (!rollNo.trim()) {
      Alert.alert('Validation', 'Roll number required.');
      return;
    }
    setSaving(true);
    try {
      await api.patch(`/api/academics/students/${id}/`, {
        first_name: firstName,
        last_name: lastName,
        username: username.trim(),
        email,
        roll_no: rollNo.trim(),
        gender,
        course_id: courseId,
        current_semester_id: selectedSemesterId,
        contact_number: contactNumber.trim() || undefined,
        blood_group: bloodGroup.trim() || undefined,
        address: address.trim() || undefined,
        date_of_birth: dateOfBirth ? toLocalIsoDate(dateOfBirth) : null,
      });
      Alert.alert('Success', 'Student details updated successfully.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (e: any) {
      Alert.alert('Error', formatError(e));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: t.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={t.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.background }} contentContainerStyle={{ padding: 20 }}>
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>First Name</Text>
          <TextInput value={firstName} onChangeText={setFirstName}
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Last Name</Text>
          <TextInput value={lastName} onChangeText={setLastName}
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]} />
        </View>
      </View>

      {[['Username', username, setUsername],
        ['Email', email, setEmail], ['Roll No.', rollNo, setRollNo],
        ['Contact Number', contactNumber, setContactNumber],
        ['Blood Group', bloodGroup, setBloodGroup]].map(([lbl, val, set]) => (
        <View key={lbl as string} style={{ marginBottom: 14 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>{lbl as string}</Text>
          <TextInput value={val as string} onChangeText={set as any}
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]} />
        </View>
      ))}

      <View style={{ marginBottom: 14 }}>
        <Text style={[styles.lbl, { color: t.textSecondary }]}>Address</Text>
        <TextInput value={address} onChangeText={setAddress} multiline numberOfLines={3} textAlignVertical="top"
          style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text, height: 100, paddingTop: 12 }]} />
      </View>

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Date of Birth</Text>
      <Pressable
        onPress={() => setShowDob(true)}
        style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, marginBottom: 14 }]}
      >
        <Text style={{ color: dateOfBirth ? t.text : t.textMuted }}>
          {dateOfBirth ? toLocalIsoDate(dateOfBirth) : 'Select date...'}
        </Text>
      </Pressable>
      {showDob && (
        <DateTimePicker
          value={dateOfBirth || new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            if (Platform.OS === 'android') setShowDob(false);
            if (selectedDate) setDateOfBirth(selectedDate);
          }}
        />
      )}
      <Text style={[styles.lbl, { color: t.textSecondary }]}>Gender</Text>
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border, marginBottom: 14 }]}>
        <Picker
          selectedValue={gender}
          onValueChange={(val) => setGender(val)}
          style={{ color: t.text }}
          dropdownIconColor={t.text}
        >
          {['Male', 'Female'].map(g => (
            <Picker.Item key={g} label={g} value={g} />
          ))}
        </Picker>
      </View>

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Course</Text>
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border, marginBottom: 14 }]}>
        <Picker
          selectedValue={courseId}
          onValueChange={(val) => setCourseId(val)}
          style={{ color: t.text }}
          dropdownIconColor={t.text}
        >
          {courses.map(c => (
            <Picker.Item key={c.id} label={c.course_name} value={c.id} />
          ))}
        </Picker>
      </View>

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Current Semester</Text>
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border, marginBottom: 20 }]}>
        <Picker
          selectedValue={selectedSemesterId}
          onValueChange={(val) => setSelectedSemesterId(val)}
          style={{ color: t.text }}
          dropdownIconColor={t.text}
        >
          <Picker.Item label="Not Assigned" value={null} />
          {semesters.map(s => (
            <Picker.Item key={s.id} label={`Semester ${s.semester_number}`} value={s.id} />
          ))}
        </Picker>
      </View>

      <Pressable onPress={save} disabled={saving}
        style={[styles.btn, { backgroundColor: t.primary, opacity: saving ? 0.7 : 1 }]}>
        <Text style={{ color: t.onPrimary, fontWeight: '700' }}>{saving ? 'Saving…' : 'Save Changes'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  pickerContainer: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  btn: { height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
});
