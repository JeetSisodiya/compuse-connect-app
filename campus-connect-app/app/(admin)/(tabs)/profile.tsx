import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import { persistentStorage } from '@/lib/persistentStorage';

type ProfileInfo = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  roll_no?: string;
  course_name?: string;
  semester_number?: number;
  department_name?: string;
};

export default function SettingsScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [notifications, setNotifications] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [postingPwd, setPostingPwd] = useState(false);

  useEffect(() => {
    api.get<ProfileInfo>('/api/users/me/profile/').then(res => setProfile(res.data)).catch(() => {});
    persistentStorage.getItem('settings_notifications').then(val => {
      if (val === 'false') setNotifications(false);
    });
  }, []);

  const toggleNotifications = (val: boolean) => {
    setNotifications(val);
    persistentStorage.setItem('settings_notifications', String(val));
  };

  const name = `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim() || user?.username || 'User';
  const initials = name.split(' ').map(x => x[0]).join('').substring(0, 2).toUpperCase();

  const onLogout = () => {
    Alert.alert('Log out', 'You will need to sign in again.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  const onChangePassword = async () => {
    if (!oldPassword || !newPassword) return Alert.alert('Error', 'Please fill all fields');
    if (newPassword.length < 6) return Alert.alert('Error', 'Password too short');
    setPostingPwd(true);
    try {
      await api.post('/api/users/change-password/', { old_password: oldPassword, new_password: newPassword });
      Alert.alert('Success', 'Password changed successfully');
      setShowPasswordModal(false);
      setOldPassword('');
      setNewPassword('');
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Could not change password');
    } finally {
      setPostingPwd(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      {/* Banner */}
      <View style={[styles.banner, { backgroundColor: t.background, paddingTop: insets.top + 16 }]}>
        <Text style={[styles.bannerTitle, { color: t.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {/* Profile Card */}
        <Pressable onPress={() => router.push('/personal-info')} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <View style={styles.pTop}>
            <View>
              <View style={[styles.avatar, { backgroundColor: t.primary }]}>
                <Text style={[styles.avatarTxt, { color: t.onPrimary }]}>{initials}</Text>
              </View>
            </View>
            <View style={{ flex: 1, paddingLeft: 16 }}>
              <Text style={[styles.pName, { color: t.text }]}>{name}</Text>
              <Text style={{ color: t.textMuted, marginTop: 2 }}>@{user?.username}</Text>
              <View style={[styles.rolePill, { backgroundColor: t.primary + '22' }]}>
                <Text style={{ color: t.primary, fontWeight: '600', fontSize: 12 }}>
                  {profile?.role === 'STUDENT' ? `Student - ${profile.course_name} Sem ${profile.semester_number}` : profile?.role === 'FACULTY' ? `Faculty - ${profile.department_name}` : 'Admin'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={t.textMuted} />
          </View>
        </Pressable>

        {/* ACCOUNT */}
        <Text style={[styles.sectionTitle, { color: t.textMuted }]}>ACCOUNT</Text>
        <View style={[styles.group, { backgroundColor: t.card, borderColor: t.border }]}>
          <Pressable onPress={() => router.push('/personal-info')} style={[styles.row, { borderBottomColor: t.border, borderBottomWidth: 1 }]}>
            <View style={[styles.iconBox, { backgroundColor: t.pillStudent }]}>
              <Ionicons name="person" size={18} color={t.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: t.text }]}>Personal info</Text>
              <Text style={{ color: t.textMuted, fontSize: 12 }}>Name, email, phone</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={t.textMuted} />
          </Pressable>
          <Pressable onPress={() => setShowPasswordModal(true)} style={[styles.row, { borderBottomColor: t.border, borderBottomWidth: 1 }]}>
            <View style={[styles.iconBox, { backgroundColor: t.warning + '22' }]}>
              <Ionicons name="lock-closed" size={18} color={t.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: t.text }]}>Change password</Text>
              <Text style={{ color: t.textMuted, fontSize: 12 }}>Update your password</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={t.textMuted} />
          </Pressable>
          {profile?.role === 'STUDENT' && profile?.roll_no ? (
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: t.success + '22' }]}>
                <Ionicons name="id-card" size={18} color={t.success} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: t.text }]}>Enrollment no.</Text>
                <Text style={{ color: t.textMuted, fontSize: 12 }}>{profile.roll_no}</Text>
              </View>
              <Text style={{ color: t.textMuted, fontWeight: '700' }}>View</Text>
            </View>
          ) : null}
        </View>

        {/* PREFERENCES */}
        <Text style={[styles.sectionTitle, { color: t.textMuted, marginTop: 24 }]}>PREFERENCES</Text>
        <View style={[styles.group, { backgroundColor: t.card, borderColor: t.border, marginBottom: 24 }]}>
          <View style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: t.warning + '22' }]}>
              <Ionicons name="moon" size={18} color={t.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: t.text }]}>Dark mode</Text>
              <Text style={{ color: t.textMuted, fontSize: 12 }}>{t.override === 'system' ? 'Follows system setting' : t.override === 'dark' ? 'On' : 'Off'}</Text>
            </View>
            <Switch
                value={t.override === 'dark'}
                onValueChange={(v) => t.setOverride(v ? 'dark' : 'light')} 
            />
          </View>
        </View>
        <View style={[styles.group, { backgroundColor: t.card, borderColor: t.border }]}>
          <Pressable onPress={onLogout} style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: t.errorBackground }]}>
              <Ionicons name="log-out" size={18} color={t.error} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: t.error }]}>Log out</Text>
            </View>
          </Pressable>
        </View>


      </ScrollView>

      <Modal visible={showPasswordModal} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: t.card, padding: 24, borderRadius: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: t.text, marginBottom: 16 }}>Change Password</Text>
            <TextInput
              secureTextEntry
              placeholder="Old password"
              placeholderTextColor={t.textMuted}
              value={oldPassword}
              onChangeText={setOldPassword}
              style={{ borderWidth: 1, borderColor: t.border, borderRadius: 8, padding: 12, marginBottom: 12, color: t.text }}
            />
            <TextInput
              secureTextEntry
              placeholder="New password"
              placeholderTextColor={t.textMuted}
              value={newPassword}
              onChangeText={setNewPassword}
              style={{ borderWidth: 1, borderColor: t.border, borderRadius: 8, padding: 12, marginBottom: 20, color: t.text }}
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Pressable onPress={() => setShowPasswordModal(false)} style={{ flex: 1, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: t.border, borderRadius: 8 }}>
                <Text style={{ color: t.text, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Pressable onPress={onChangePassword} disabled={postingPwd} style={{ flex: 1, padding: 12, alignItems: 'center', backgroundColor: t.primary, borderRadius: 8, opacity: postingPwd ? 0.7 : 1 }}>
                <Text style={{ color: t.onPrimary, fontWeight: '600' }}>{postingPwd ? 'Wait...' : 'Save'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { paddingHorizontal: 20, paddingBottom: 8 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, marginLeft: -4 },
  bannerTitle: { fontSize: 26, fontWeight: '800' },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 24, elevation: 10, shadowColor: '#000', shadowOffset: {width:0, height:4}, shadowOpacity: 0.1, shadowRadius: 10 },
  pTop: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 24, fontWeight: '700' },
  editBadge: { position: 'absolute', bottom: -2, right: -2, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  pName: { fontSize: 18, fontWeight: '700' },
  rolePill: { alignSelf: 'flex-start', marginTop: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '800', letterSpacing: 0.5, marginBottom: 8, marginLeft: 4 },
  group: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  iconBox: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
});
