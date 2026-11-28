import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

export default function CreateDepartment() {
  const t = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Department name is required.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/academics/departments/', {
        name: name.trim(),
      });
      Alert.alert('Created', 'Department created successfully.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', formatError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.background }} contentContainerStyle={{ padding: 20 }}>
      <View style={{ marginBottom: 20 }}>
        <Text style={[styles.lbl, { color: t.textSecondary }]}>Department Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Computer Science"
          placeholderTextColor={t.textMuted}
          style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
        />
      </View>

      <Pressable
        onPress={submit}
        disabled={loading}
        style={[styles.btn, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
      >
        <Text style={{ color: t.onPrimary, fontWeight: '700' }}>
          {loading ? 'Creating…' : 'Create Department'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inp: { borderWidth: 1, borderRadius: 12, padding: 14 },
  btn: { height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
