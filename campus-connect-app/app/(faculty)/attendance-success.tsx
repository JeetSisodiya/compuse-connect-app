import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';

export default function AttendanceSuccess() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();

  const {
    subjectName,
    date,
    total,
    present,
    absent,
    absentNames,
    semester,
  } = params;

  const absentList = typeof absentNames === 'string' ? JSON.parse(absentNames) : [];

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ alignItems: 'center', paddingBottom: 32 }}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: t.primary, paddingTop: insets.top + 10, alignSelf: 'stretch' }]}>
          <Text style={[styles.headerTitle, { color: t.onPrimary }]}>Attendance</Text>
          <Text style={[styles.headerSubtitle, { color: t.onPrimary + 'cc' }]}>{subjectName} · {semester}</Text>
        </View>

        <View style={{ width: '100%', paddingHorizontal: 24, alignItems: 'center' }}>
          {/* Success Icon */}
          <View style={[styles.successCircle, { backgroundColor: t.card }]}>
            <View style={[styles.innerCircle, { backgroundColor: t.success + '15' }]}>
              <Ionicons name="checkmark" size={40} color={t.success} />
            </View>
          </View>

          <Text style={[styles.mainTitle, { color: t.text }]}>Submitted!</Text>
          <Text style={[styles.desc, { color: t.textMuted }]}>
            Attendance for {date} has been recorded successfully.
          </Text>

          {/* Summary Card */}
          <View style={[styles.summaryCard, { backgroundColor: t.card, borderColor: t.border }]}>
            <View style={[styles.summaryRow, { borderBottomColor: t.border }]}>
              <Text style={[styles.summaryLabel, { color: t.textMuted }]}>Subject</Text>
              <Text style={[styles.summaryValue, { color: t.text }]}>{subjectName}</Text>
            </View>
            <View style={[styles.summaryRow, { borderBottomColor: t.border }]}>
              <Text style={[styles.summaryLabel, { color: t.textMuted }]}>Date</Text>
              <Text style={[styles.summaryValue, { color: t.text }]}>{date}</Text>
            </View>
            <View style={[styles.summaryRow, { borderBottomColor: t.border }]}>
              <Text style={[styles.summaryLabel, { color: t.textMuted }]}>Total students</Text>
              <Text style={[styles.summaryValue, { color: t.text }]}>{total}</Text>
            </View>
            <View style={[styles.summaryRow, { borderBottomColor: t.border }]}>
              <Text style={[styles.summaryLabel, { color: t.textMuted }]}>Present</Text>
              <Text style={[styles.summaryValue, { color: t.success, fontWeight: '800' }]}>{present}</Text>
            </View>
            <View style={[styles.summaryRow, { borderBottomWidth: 0 }]}>
              <Text style={[styles.summaryLabel, { color: t.textMuted }]}>Absent</Text>
              <Text style={[styles.summaryValue, { color: t.danger, fontWeight: '800' }]}>{absent}</Text>
            </View>
          </View>

          {/* Absent List Card */}
          {absentList.length > 0 && (
            <View style={[styles.absentCard, { backgroundColor: t.danger + '10', borderColor: t.danger + '30' }]}>
              <Text style={[styles.absentTitle, { color: t.danger }]}>Absent students ({absent})</Text>
              <View style={styles.chipContainer}>
                {absentList.slice(0, 3).map((name: string, i: number) => (
                  <View key={i} style={[styles.chip, { backgroundColor: t.card, borderColor: t.border }]}>
                    <Text style={[styles.chipText, { color: t.text }]}>{name}</Text>
                  </View>
                ))}
                {absentList.length > 3 && (
                  <View style={[styles.chip, { backgroundColor: t.card, borderColor: t.border }]}>
                    <Text style={[styles.chipText, { color: t.text }]}>+{absentList.length - 3} more</Text>
                  </View>
                )}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Footer Buttons */}
      <View style={[styles.footer, { backgroundColor: t.card, borderTopColor: t.border, paddingBottom: Math.max(insets.bottom, 20) }]}>
        <Pressable
          onPress={() => router.replace('/(faculty)/(tabs)/dashboard')}
          style={[styles.btn, { backgroundColor: t.primary, flex: 1.2 }]}
        >
          <Text style={[styles.btnText, { color: t.onPrimary }]}>Done</Text>
        </Pressable>
        <Pressable
          onPress={() => router.back()}
          style={[styles.btnOutline, { borderColor: t.border, flex: 1 }]}
        >
          <Text style={[styles.btnOutlineText, { color: t.primary }]}>Mark another</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingBottom: 60,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 16,
    marginTop: 4,
  },
  successCircle: {
    marginTop: -50,
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  innerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 20,
  },
  desc: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  summaryCard: {
    width: '100%',
    borderRadius: 24,
    padding: 20,
    marginTop: 30,
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  absentCard: {
    width: '100%',
    borderRadius: 20,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
  },
  absentTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    padding: 24,
    gap: 16,
    borderTopWidth: 1,
  },
  btn: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 18,
    fontWeight: '700',
  },
  btnOutline: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  btnOutlineText: {
    fontSize: 17,
    fontWeight: '700',
  },
});
