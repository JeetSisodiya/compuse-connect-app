import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';

const SECTIONS = [
  { label: 'Courses', icon: 'library-outline', route: '/(admin)/manage-courses', desc: 'View, edit, delete courses' },
  { label: 'Departments', icon: 'business-outline', route: '/(admin)/manage-departments', desc: 'Edit department names' },
  { label: 'Subjects', icon: 'book-outline', route: '/(admin)/manage-subjects', desc: 'Manage subject assignments' },
  { label: 'Faculty', icon: 'briefcase-outline', route: '/(admin)/manage-faculty', desc: 'Edit faculty details' },
  { label: 'Students', icon: 'school-outline', route: '/(admin)/manage-students', desc: 'View and update students' },
  { label: 'Attendance', icon: 'checkmark-circle-outline', route: '/(admin)/manage-attendance', desc: 'Manage student attendance' },
  { label: 'Submissions', icon: 'document-text-outline', route: '/(admin)/manage-submissions', desc: 'Review assignment submissions' },
  { label: 'Results', icon: 'ribbon-outline', route: '/(admin)/manage-results', desc: 'Audit and edit student results' },
  { label: 'Announcements', icon: 'megaphone-outline', route: '/(admin)/manage-announcements', desc: 'View and edit notices' },
] as const;

export default function ManageHub() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentContainerStyle={{ 
        padding: 20, 
        gap: 12, 
        paddingBottom: insets.bottom + 40, 
        paddingTop: insets.top + 16,
        flexGrow: 1 
      }}
    >
      <Text style={[styles.h, { color: t.text }]}>Manage records</Text>
      <Text style={{ color: t.textMuted, marginBottom: 8 }}>
        View, edit or delete existing records in the system.
      </Text>

      {SECTIONS.map((s) => (
        <Pressable
          key={s.label}
          onPress={() => router.push(s.route as any)}
          style={({ pressed }) => [
            styles.card,
            { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.92 : 1 },
          ]}
        >
          <Ionicons name={s.icon as any} size={28} color={t.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.t, { color: t.text }]}>{s.label}</Text>
            <Text style={{ color: t.textMuted, marginTop: 4 }}>{s.desc}</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={t.textMuted} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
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
