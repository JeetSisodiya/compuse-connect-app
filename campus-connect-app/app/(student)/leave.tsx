import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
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

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export default function StudentLeave() {
  const t = useTheme();
  const router = useRouter();
  const [from, setFrom] = useState(new Date());
  const [to, setTo] = useState(new Date());
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const durationDays = useMemo(() => {
    const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
    const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
    return Math.max(1, Math.round((b - a) / 86400000) + 1);
  }, [from, to]);

  const submit = async () => {
    if (!reason.trim()) {
      Alert.alert('Validation', 'Please enter a reason.');
      return;
    }
    if (to < from) {
      Alert.alert('Validation', 'End date must be on or after start date.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/leaves/student/request/', {
        from_date: toIsoDate(from),
        to_date: toIsoDate(to),
        reason: reason.trim(),
      });
      Alert.alert('Success', 'Leave request submitted.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Error', 'Could not submit leave request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      <Text style={[styles.label, { color: t.textSecondary }]}>From</Text>
      <Pressable
        onPress={() => setShowFrom(true)}
        style={[styles.pick, { backgroundColor: t.card, borderColor: t.border }]}
      >
        <Text style={{ color: t.text }}>{toIsoDate(from)}</Text>
      </Pressable>
      {showFrom ? (
        <DateTimePicker
          value={from}
          mode="date"
          onValueChange={(_, d) => {
            if (Platform.OS === 'android') setShowFrom(false);
            if (d) setFrom(d);
          }}
          onDismiss={() => {
            if (Platform.OS === 'android') setShowFrom(false);
          }}
        />
      ) : null}

      <Text style={[styles.label, { color: t.textSecondary, marginTop: 16 }]}>
        To
      </Text>
      <Pressable
        onPress={() => setShowTo(true)}
        style={[styles.pick, { backgroundColor: t.card, borderColor: t.border }]}
      >
        <Text style={{ color: t.text }}>{toIsoDate(to)}</Text>
      </Pressable>
      {showTo ? (
        <DateTimePicker
          value={to}
          mode="date"
          onValueChange={(_, d) => {
            if (Platform.OS === 'android') setShowTo(false);
            if (d) setTo(d);
          }}
          onDismiss={() => {
            if (Platform.OS === 'android') setShowTo(false);
          }}
        />
      ) : null}

      <View style={[styles.badge, { backgroundColor: t.pillFaculty, marginTop: 16 }]}>
        <Text style={{ color: t.success, fontWeight: '700' }}>
          Duration: {durationDays} day{durationDays === 1 ? '' : 's'}
        </Text>
      </View>

      <Text style={[styles.label, { color: t.textSecondary, marginTop: 20 }]}>
        Reason
      </Text>
      <TextInput
        value={reason}
        onChangeText={setReason}
        placeholder="Describe your leave reason"
        placeholderTextColor={t.textMuted}
        multiline
        style={[
          styles.area,
          {
            backgroundColor: t.card,
            borderColor: t.border,
            color: t.text,
          },
        ]}
      />

      <Pressable
        onPress={submit}
        disabled={loading}
        style={[
          styles.btn,
          { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 },
        ]}
      >
        <Text style={{ color: t.onPrimary, fontWeight: '700' }}>
          {loading ? 'Submitting…' : 'Submit request'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  pick: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  area: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 120,
    padding: 12,
    textAlignVertical: 'top',
  },
  btn: {
    marginTop: 24,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
