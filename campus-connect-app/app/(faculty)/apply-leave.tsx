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
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { toLocalIsoDate } from '@/lib/dates';



export default function ApplyLeave() {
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
      await api.post('/api/leaves/faculty/request/', {
        from_date: toLocalIsoDate(from),
        to_date: toLocalIsoDate(to),
        reason: reason.trim(),
      });
      Alert.alert('Success', 'Leave request submitted.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch {
      Alert.alert('Error', 'Could not submit leave request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.background }} contentContainerStyle={{ padding: 24 }}>
      <View style={{ flexDirection: 'row', gap: 16, marginBottom: 24 }}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>FROM DATE</Text>
          <Pressable
            onPress={() => setShowFrom(true)}
            style={[styles.pick, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <Text style={{ color: t.text }}>{toLocalIsoDate(from)}</Text>
          </Pressable>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.lbl, { color: t.textSecondary }]}>TO DATE</Text>
          <Pressable
            onPress={() => setShowTo(true)}
            style={[styles.pick, { backgroundColor: t.card, borderColor: t.border }]}
          >
            <Text style={{ color: t.text }}>{toLocalIsoDate(to)}</Text>
          </Pressable>
        </View>
      </View>

      {showFrom && (
        <DateTimePicker
          value={from}
          mode="date"
          onChange={(_, d) => {
            if (Platform.OS === 'android') setShowFrom(false);
            if (d) setFrom(d);
          }}
        />
      )}
      {showTo && (
        <DateTimePicker
          value={to}
          mode="date"
          onChange={(_, d) => {
            if (Platform.OS === 'android') setShowTo(false);
            if (d) setTo(d);
          }}
        />
      )}

      <View style={[styles.durationBadge, { backgroundColor: t.primary + '15' }]}>
        <Ionicons name="calendar" size={16} color={t.primary} />
        <Text style={{ color: t.primary, fontWeight: '700' }}>
          Duration: {durationDays} day{durationDays === 1 ? '' : 's'}
        </Text>
      </View>

      <Text style={[styles.lbl, { color: t.textSecondary, marginTop: 24 }]}>REASON FOR LEAVE</Text>
      <TextInput
        value={reason}
        onChangeText={setReason}
        placeholder="Briefly describe why you are taking leave..."
        placeholderTextColor={t.textMuted}
        multiline
        style={[
          styles.area,
          { backgroundColor: t.card, borderColor: t.border, color: t.text },
        ]}
      />

      <Pressable
        onPress={submit}
        disabled={loading}
        style={[styles.btn, { backgroundColor: t.primary, opacity: loading ? 0.7 : 1 }]}
      >
        <Text style={{ color: t.onPrimary, fontWeight: '700', fontSize: 16 }}>
          {loading ? 'Submitting...' : 'Submit Leave Request'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lbl: { fontSize: 11, fontWeight: '800', marginBottom: 8, letterSpacing: 1 },
  pick: { borderWidth: 1, borderRadius: 12, padding: 12 },
  durationBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  area: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 120,
    padding: 14,
    textAlignVertical: 'top',
    fontSize: 15,
  },
  btn: {
    marginTop: 32,
    height: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
