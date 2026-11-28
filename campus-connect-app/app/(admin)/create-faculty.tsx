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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { toLocalIsoDate } from '@/lib/dates';
import { formatError } from '@/lib/errors';

type DeptType = { id: number; name: string };

export default function CreateFaculty() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('Professor');
  const [contactNumber, setContactNumber] = useState('');
  const [joiningDate, setJoiningDate] = useState<Date | null>(null);
  const [showJoinDate, setShowJoinDate] = useState(false);
  const [departments, setDepartments] = useState<DeptType[]>([]);
  const [departmentId, setDepartmentId] = useState<number | null>(null);
  const [address, setAddress] = useState('');

  const loadDepts = useCallback(async () => {
    try {
      const { data } = await api.get<DeptType[]>('/api/academics/departments/');
      setDepartments(data);
      if (data.length > 0) setDepartmentId(data[0].id);
    } catch {
      Alert.alert('Error', 'Could not load departments.');
    }
  }, []);

  useEffect(() => {
    loadDepts().catch(() => undefined);
  }, [loadDepts]);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !username.trim() ||
      !password ||
      !email.trim() ||
      !contactNumber.trim() ||
      !departmentId
    ) {
      Alert.alert('Validation', 'Please fill all required fields.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/api/users/admin/create-faculty/', {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        username: username.trim(),
        password,
        email: email.trim() || undefined,
        department_id: departmentId,
        designation: designation,
        contact_number: contactNumber.trim() || undefined,
        joining_date: joiningDate ? toLocalIsoDate(joiningDate) : undefined,
        address: address.trim(),
      });

      const d = res.data.data;
      router.replace({
        pathname: '/(admin)/faculty-success',
        params: {
          name: d.full_name,
          employee_id: d.employee_id,
          department: d.department,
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

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Designation</Text>
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border }]}>
        <Picker
          selectedValue={designation}
          onValueChange={(v) => setDesignation(v)}
          style={{ color: t.text }}
          dropdownIconColor={t.text}
        >
          <Picker.Item label="Professor" value="Professor" />
          <Picker.Item label="Assistant Professor" value="Assistant Professor" />
        </Picker>
      </View>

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

      <View style={{ marginBottom: 14 }}>
        <Text style={[styles.lbl, { color: t.textSecondary }]}>Contact Number</Text>
        <TextInput
          value={contactNumber}
          onChangeText={setContactNumber}
          style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
        />
      </View>

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Joining Date (optional)</Text>
      <Pressable
        onPress={() => setShowJoinDate(true)}
        style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, marginBottom: 14 }]}
      >
        <Text style={{ color: joiningDate ? t.text : t.textMuted }}>
          {joiningDate ? toLocalIsoDate(joiningDate) : 'Select date...'}
        </Text>
      </Pressable>
      {showJoinDate && (
        <DateTimePicker
          value={joiningDate || new Date()}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            if (Platform.OS === 'android') setShowJoinDate(false);
            if (selectedDate) setJoiningDate(selectedDate);
          }}
        />
      )}

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Department</Text>
      {departments.length === 0 ? (
        <Text style={{ color: t.textMuted, marginBottom: 20 }}>No departments available.</Text>
      ) : (
        <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border }]}>
          <Picker
            selectedValue={departmentId}
            onValueChange={(itemValue) => setDepartmentId(itemValue)}
            style={{ color: t.text }}
            dropdownIconColor={t.text}
          >
            {departments.map((d) => (
              <Picker.Item key={d.id} label={d.name} value={d.id} />
            ))}
          </Picker>
        </View>
      )}

      <Pressable
        onPress={submit}
        disabled={loading}
        style={[styles.btn, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
      >
        <Text style={{ color: t.onPrimary, fontWeight: '700' }}>
          {loading ? 'Creating…' : 'Create faculty'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 16, borderWidth: 1 },
  pickerContainer: { borderWidth: 1, borderRadius: 12, marginBottom: 20, overflow: 'hidden' },
  btn: { height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
