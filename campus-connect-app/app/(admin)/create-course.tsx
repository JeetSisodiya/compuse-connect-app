import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { formatError } from '@/lib/errors';

export default function CreateCourse() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [courseName, setCourseName] = useState('');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!courseName.trim() || !duration.trim()) {
      Alert.alert('Validation', 'Fill all fields.');
      return;
    }
    const durationNum = parseInt(duration, 10);
    if (isNaN(durationNum) || durationNum <= 0) {
      Alert.alert('Validation', 'Enter a valid duration in years.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/academics/courses/', {
        course_name: courseName.trim(),
        duration_years: durationNum,
      });
      Alert.alert('Created', 'Course created successfully.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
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
      <View style={{ marginBottom: 14 }}>
        <Text style={[styles.lbl, { color: t.textSecondary }]}>Course Name</Text>
        <TextInput
          value={courseName}
          onChangeText={setCourseName}
          placeholder="e.g. B.Tech Computer Science"
          placeholderTextColor={t.textMuted}
          style={[styles.inp, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
        />
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={[styles.lbl, { color: t.textSecondary }]}>Duration (Years)</Text>
        <TextInput
          value={duration}
          onChangeText={setDuration}
          keyboardType="number-pad"
          placeholder="e.g. 4"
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
          {loading ? 'Creating…' : 'Create Course'}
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
