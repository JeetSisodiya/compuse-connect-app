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
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

type Course = { id: number; course_name: string };

export default function CreateStudent() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState<number | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('Male');
  const [contactNumber, setContactNumber] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [address, setAddress] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [showDob, setShowDob] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const { data } = await api.get<Course[]>('/api/academics/courses/');
    setCourses(data);
    if (data.length) setCourseId(data[0].id);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const submit = async () => {
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !username.trim() ||
      !password ||
      !email.trim() ||
      !contactNumber.trim() ||
      !address.trim() ||
      !dateOfBirth ||
      courseId == null
    ) {
      Alert.alert('Validation', 'Please fill all fields.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/api/users/admin/create-student/', {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        username: username.trim(),
        password,
        email: email.trim() || undefined,
        gender: gender,
        contact_number: contactNumber.trim() || undefined,
        blood_group: bloodGroup.trim() || undefined,
        address: address.trim() || undefined,
        date_of_birth: dateOfBirth ? dateOfBirth.toISOString().split('T')[0] : undefined,
        course_id: courseId,
      });

      const d = res.data.data;
      router.replace({
        pathname: '/(admin)/student-success',
        params: {
          name: d.full_name,
          enrollment: d.enrollment,
          course: d.course,
          username: d.username,
          pass: d.password
        }
      });
    } catch (e: unknown) {
      Alert.alert('Error', formatError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={{ flex: 1, backgroundColor: t.background }} 
      contentContainerStyle={{ padding: 20, paddingBottom: Math.max(insets.bottom, 20) }}
    >
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>First name</Text>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>Last name</Text>
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          />
        </View>
      </View>

      {(
        [
          ['Username', username, setUsername, false],
          ['Password', password, setPassword, true],
          ['Email', email, setEmail, false],
        ] as const
      ).map(([label, val, set, secure]) => (
        <View key={label} style={{ marginBottom: 14 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>{label}</Text>
          <TextInput
            value={val}
            onChangeText={set}
            secureTextEntry={secure}
            autoCapitalize={label === 'Username' ? 'none' : 'words'}
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          />
        </View>
      ))}

      {(
        [
          ['Contact Number', contactNumber, setContactNumber, false],
          ['Blood Group (optional)', bloodGroup, setBloodGroup, false],
        ] as const
      ).map(([label, val, set]) => (
        <View key={label} style={{ marginBottom: 14 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>{label}</Text>
          <TextInput
            value={val}
            onChangeText={set}
            style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          />
        </View>
      ))}

      <View style={{ marginBottom: 14 }}>
        <Text style={[styles.lbl, { color: t.textSecondary }]}>Address</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          style={[
            styles.inp,
            { backgroundColor: t.card, borderColor: t.border, color: t.text, height: 100, paddingTop: 12 },
          ]}
        />
      </View>

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Date of Birth</Text>
      <Pressable
        onPress={() => setShowDob(true)}
        style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, marginBottom: 14 }]}
      >
        <Text style={{ color: dateOfBirth ? t.text : t.textMuted }}>
          {dateOfBirth ? dateOfBirth.toLocaleDateString() : 'Select date...'}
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
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border }]}>
        <Picker
          selectedValue={gender}
          onValueChange={(itemValue) => setGender(itemValue)}
          style={{ color: t.text }}
          dropdownIconColor={t.text}
        >
          {['Male', 'Female'].map((g) => (
            <Picker.Item key={g} label={g} value={g} />
          ))}
        </Picker>
      </View>

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Course</Text>
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border }]}>
        <Picker
          selectedValue={courseId}
          onValueChange={(itemValue) => setCourseId(itemValue)}
          style={{ color: t.text }}
          dropdownIconColor={t.text}
        >
          {courses.map((c) => (
            <Picker.Item key={c.id} label={c.course_name} value={c.id} />
          ))}
        </Picker>
      </View>

      <Pressable
        onPress={submit}
        disabled={loading}
        style={[styles.btn, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
      >
        <Text style={{ color: t.onPrimary, fontWeight: '700' }}>
          {loading ? 'Creating…' : 'Create student'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1 },
  pickerContainer: { borderWidth: 1, borderRadius: 12, marginBottom: 14, overflow: 'hidden' },
  btn: { height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
