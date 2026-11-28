import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View, Pressable, ScrollView, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';

export default function FacultySuccess() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{
    name: string;
    employee_id: string;
    department: string;
    username: string;
    pass: string;
  }>();

  const onShare = async () => {
    try {
      await Share.share({
        message: `Campus Connect Faculty Credentials\nName: ${params.name}\nEmployee ID: ${params.employee_id}\nUsername: ${params.username}\nPassword: ${params.pass}`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ paddingHorizontal: 24, alignItems: 'center' }}>
          {/* Success Icon */}
          <View style={[styles.successCircle, { backgroundColor: t.card }]}>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: t.success + '15', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="checkmark-sharp" size={32} color={t.success} />
            </View>
          </View>

          <Text style={[styles.title, { color: t.text }]}>Account created!</Text>
          <Text style={[styles.subtitle, { color: t.textMuted }]}>
            Faculty account for {params.name} has been created. Share login credentials with them.
          </Text>

          {/* Creds Card */}
          <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
            <DetailRow label="Name" value={params.name} theme={t} />
            <DetailRow label="Employee ID" value={params.employee_id} theme={t} />
            <DetailRow label="Department" value={params.department} theme={t} />
            <DetailRow label="Username" value={params.username} theme={t} mono />
            <DetailRow label="Password" value={params.pass} theme={t} mono last />
          </View>

          {/* Action Buttons */}
          <View style={styles.row}>
            <Pressable 
              onPress={onShare}
              style={[styles.smallBtn, { backgroundColor: t.success + '15', borderColor: t.success }]}
            >
              <Text style={{ color: t.success, fontWeight: '700' }}>Share creds</Text>
            </Pressable>
          </View>

          <Pressable 
            onPress={() => router.replace('/(admin)/(tabs)/manage')}
            style={[styles.mainBtn, { backgroundColor: t.primary }]}
          >
            <Text style={{ color: t.onPrimary, fontWeight: '800', fontSize: 16 }}>Done</Text>
          </Pressable>

          <Pressable 
            onPress={() => router.replace('/(admin)/create-faculty')}
            style={[styles.outlineBtn, { borderColor: t.border }]}
          >
            <Text style={{ color: t.primary, fontWeight: '700' }}>+ Create another faculty</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function DetailRow({ label, value, theme: t, mono, last }: { label: string; value: string; theme: any, mono?: boolean, last?: boolean }) {
  return (
    <View style={[styles.detailRow, !last && { borderBottomWidth: 1, borderBottomColor: t.border }]}>
      <Text style={{ color: t.textMuted, fontSize: 14 }}>{label}</Text>
      <Text style={[
        { color: t.text, fontWeight: '700', fontSize: 15, flex: 1, textAlign: 'right' },
        mono && { color: t.primary, fontWeight: '600', fontFamily: 'monospace' }
      ]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  successCircle: { 
    width: 80, 
    height: 80, 
    borderRadius: 40,     
    alignItems: 'center', 
    justifyContent: 'center', 
    marginTop: 50, 
    marginBottom: 20,
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  subtitle: { textAlign: 'center', fontSize: 15, lineHeight: 22, paddingHorizontal: 20, marginBottom: 30 },
  card: { width: '100%', borderRadius: 20, borderWidth: 1, padding: 16, marginBottom: 24 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  smallBtn: { flex: 1, height: 48, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  mainBtn: { width: '100%', height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  outlineBtn: { width: '100%', height: 56, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
