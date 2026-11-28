import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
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

type FacultyItem = {
  id: number; name: string; username: string; email: string;
  department_id: number | null; department_name: string | null;
  designation: string | null; contact_number: string | null;
  joining_date: string | null; address: string | null;
};
type Department = { id: number; name: string };

export default function EditFaculty() {
  const { id } = useLocalSearchParams();
  const t = useTheme();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [deptId, setDeptId] = useState<number | null>(null);
  const [designation, setDesignation] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [joiningDate, setJoiningDate] = useState<Date | null>(null);
  const [showJoinDate, setShowJoinDate] = useState(false);
  const [address, setAddress] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [fRes, dRes] = await Promise.all([
        api.get<FacultyItem>(`/api/academics/faculty/${id}/`),
        api.get<Department[]>('/api/academics/departments/'),
      ]);
      const data = fRes.data;
      const parts = data.name.split(' ');
      setFirstName(parts[0] ?? '');
      setLastName(parts.slice(1).join(' '));
      setUsername(data.username);
      setEmail(data.email);
      setDeptId(data.department_id);
      setDesignation(data.designation || '');
      setContactNumber(data.contact_number || '');
      setJoiningDate(data.joining_date ? new Date(data.joining_date) : null);
      setAddress(data.address || '');
      setDepartments(dRes.data);
    } catch {
      Alert.alert('Error', 'Failed to load faculty details');
      router.back();
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      await api.patch(`/api/academics/faculty/${id}/`, {
        first_name: firstName,
        last_name: lastName,
        username: username.trim(),
        email,
        department_id: deptId,
        designation: designation.trim() || undefined,
        contact_number: contactNumber.trim() || undefined,
        joining_date: joiningDate ? joiningDate.toISOString().split('T')[0] : undefined,
        address: address.trim() || "",
      });
      Alert.alert('Success', 'Faculty details updated successfully.', [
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
      ['Email', email, setEmail],
      ['Contact Number', contactNumber, setContactNumber]].map(
        ([lbl, val, set]) => (
          <View key={lbl as string} style={{ marginBottom: 14 }}>
            <Text style={[styles.lbl, { color: t.textSecondary }]}>{lbl as string}</Text>
            <TextInput value={val as string} onChangeText={set as any}
              style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]} />
          </View>
        ),
      )}

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Designation</Text>
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border, marginBottom: 14 }]}>
        <Picker
          selectedValue={designation}
          onValueChange={(val) => setDesignation(val)}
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

      <Text style={[styles.lbl, { color: t.textSecondary }]}>Joining Date</Text>
      <Pressable
        onPress={() => setShowJoinDate(true)}
        style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, marginBottom: 14 }]}
      >
        <Text style={{ color: joiningDate ? t.text : t.textMuted }}>
          {joiningDate ? joiningDate.toLocaleDateString() : 'Select date...'}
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
      <View style={[styles.pickerContainer, { backgroundColor: t.card, borderColor: t.border, marginBottom: 20 }]}>
        <Picker
          selectedValue={deptId}
          onValueChange={(val) => setDeptId(val)}
          style={{ color: t.text }}
          dropdownIconColor={t.text}
        >
          <Picker.Item label="Select Department..." value={null} />
          {departments.map((d) => (
            <Picker.Item key={d.id} label={d.name} value={d.id} />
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
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  pickerContainer: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  btn: { height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
});
