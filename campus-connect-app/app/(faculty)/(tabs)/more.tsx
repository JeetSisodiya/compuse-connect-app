import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';

const items = [
  { title: 'Study material', path: '/(faculty)/manage-materials', icon: 'book-outline' as const },
  { title: 'Assignments', path: '/(faculty)/assignments', icon: 'cloud-upload-outline' as const },
  { title: 'Upload results', path: '/(faculty)/upload-results', icon: 'stats-chart-outline' as const },
  { title: 'New announcement', path: '/(faculty)/announcement', icon: 'megaphone-outline' as const },
  { title: 'Request leave', path: '/(faculty)/leave', icon: 'exit-outline' as const },
];

export default function FacultyMore() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: t.background, paddingTop: insets.top + 16 }}>
      <Text style={[styles.h, { color: t.text, paddingHorizontal: 20 }]}>Create & requests</Text>
      <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
        {items.map((it) => (
          <Pressable
            key={it.path}
            onPress={() => router.push(it.path as never)}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: t.card, borderColor: t.border, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <Ionicons name={it.icon} size={22} color={t.primary} />
            <Text style={[styles.rowTxt, { color: t.text }]}>{it.title}</Text>
            <Ionicons name="chevron-forward" size={20} color={t.textMuted} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  rowTxt: { flex: 1, fontSize: 16, fontWeight: '600' },
});
