import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';

type ProfileInfo = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  roll_no?: string;
  course_name?: string;
  course_duration?: number;
  semester_number?: number;
  department_name?: string;
  gender?: string;
  contact_number?: string;
  date_of_birth?: string;
  blood_group?: string;
  address?: string;
  designation?: string;
  qualification?: string;
  joining_date?: string;
};

export default function PersonalInfoScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<ProfileInfo>('/api/users/me/profile/')
      .then(res => {
        setProfile(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: t.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={t.primary} />
      </View>
    );
  }

  const name = `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim() || profile?.username || 'User';

  const InfoRow = ({ label, value, icon }: { label: string; value?: string | number; icon: keyof typeof Ionicons.glyphMap }) => (
    <View style={[styles.row, { borderBottomColor: t.border }]}>
      <View style={[styles.iconBox, { backgroundColor: t.pillAll }]}>
        <Ionicons name={icon} size={18} color={t.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, { color: t.textMuted }]}>{label}</Text>
        <Text style={[styles.value, { color: t.text }]}>{value || 'Not provided'}</Text>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: t.card, borderBottomColor: t.border, paddingTop: insets.top }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={t.text} />
        </Pressable>
        <Text style={[styles.title, { color: t.text }]}>Personal info</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <InfoRow label="Full Name" value={name} icon="person-outline" />
          <InfoRow label="Username" value={`@${profile?.username}`} icon="at" />
          <InfoRow label="Email Address" value={profile?.email} icon="mail-outline" />
          
          {profile?.role === 'STUDENT' ? (
            <>
              <InfoRow label="Gender" value={profile.gender} icon="male-female-outline" />
              <InfoRow label="Enrollment Number" value={profile.roll_no} icon="id-card-outline" />
              <InfoRow label="Course Enrolled" value={profile.course_name} icon="book-outline" />
              <InfoRow label="Course Duration" value={profile.course_duration ? `${profile.course_duration} Years` : 'Unknown'} icon="time-outline" />
              <InfoRow label="Current Semester" value={profile.semester_number ? `Semester ${profile.semester_number}` : 'Unknown'} icon="school-outline" />
              <InfoRow label="Contact Number" value={profile.contact_number} icon="call-outline" />
              <InfoRow label="Date of Birth" value={profile.date_of_birth} icon="calendar-outline" />
              <InfoRow label="Blood Group" value={profile.blood_group} icon="water-outline" />
              <InfoRow label="Address" value={profile.address} icon="home-outline" />
            </>
          ) : profile?.role === 'FACULTY' ? (
            <>
              <InfoRow label="Department" value={profile.department_name} icon="business-outline" />
              <InfoRow label="Designation" value={profile.designation} icon="briefcase-outline" />
              <InfoRow label="Contact Number" value={profile.contact_number} icon="call-outline" />
              <InfoRow label="Address" value={profile.address} icon="home-outline" />
              <InfoRow label="Joining Date" value={profile.joining_date} icon="calendar-outline" />
            </>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 16, paddingHorizontal: 10, borderBottomWidth: 1 },
  backBtn: { padding: 10 },
  title: { fontSize: 18, fontWeight: '700' },
  card: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  value: { fontSize: 16, fontWeight: '700' },
});
