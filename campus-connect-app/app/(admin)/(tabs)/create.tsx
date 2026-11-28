import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';

export default function AdminCreateHub() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.background, paddingTop: insets.top + 16 }}>
      <Text style={[styles.h, { color: t.text, paddingHorizontal: 20 }]}>Create accounts</Text>
      <View style={{ padding: 20, gap: 12 }}>
        <Pressable
          onPress={() => router.push('/(admin)/create-student')}
          style={({ pressed }) => [styles.card, { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.92 : 1 }]}
        >
          <Ionicons name="school-outline" size={28} color={t.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.t, { color: t.text }]}>New student</Text>
            <Text style={{ color: t.textMuted, marginTop: 4 }}>Enrollment, course, semester</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={t.textMuted} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/(admin)/create-faculty')}
          style={({ pressed }) => [styles.card, { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.92 : 1 }]}
        >
          <Ionicons name="briefcase-outline" size={28} color={t.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.t, { color: t.text }]}>New faculty</Text>
            <Text style={{ color: t.textMuted, marginTop: 4 }}>Department</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={t.textMuted} />
        </Pressable>
      </View>

      <Text style={[styles.h, { color: t.text, paddingHorizontal: 20, marginTop: 10 }]}>Manage academics</Text>
      <View style={{ padding: 20, gap: 12, paddingBottom: 40 }}>
        <Pressable
          onPress={() => router.push('/(admin)/create-department')}
          style={({ pressed }) => [styles.card, { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.92 : 1 }]}
        >
          <Ionicons name="business-outline" size={28} color={t.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.t, { color: t.text }]}>Department</Text>
            <Text style={{ color: t.textMuted, marginTop: 4 }}>Add new departments</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={t.textMuted} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/(admin)/create-course')}
          style={({ pressed }) => [styles.card, { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.92 : 1 }]}
        >
          <Ionicons name="library-outline" size={28} color={t.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.t, { color: t.text }]}>Course</Text>
            <Text style={{ color: t.textMuted, marginTop: 4 }}>Add new course programs</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={t.textMuted} />
        </Pressable>


        <Pressable
          onPress={() => router.push('/(admin)/create-subject')}
          style={({ pressed }) => [styles.card, { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.92 : 1 }]}
        >
          <Ionicons name="book-outline" size={28} color={t.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.t, { color: t.text }]}>Subject</Text>
            <Text style={{ color: t.textMuted, marginTop: 4 }}>Assign subjects to faculty</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={t.textMuted} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
  },
  t: { fontSize: 17, fontWeight: '700' },
});
