import { FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Linking,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function Settings() {
  const router = useRouter();
  const [isDark, setIsDark] = useState(false);

  // Load tema saat halaman dibuka
  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme) setIsDark(savedTheme === 'dark');
    };
    loadTheme();
  }, []);

  // Simpan tema saat diubah
  const toggleTheme = async () => {
  const newTheme = !isDark ? 'dark' : 'light';
  setIsDark(!isDark);
  await AsyncStorage.setItem('theme', newTheme); // Simpan status tema
};

  const colors = {
    bg: isDark ? '#0a0a0a' : '#f8f9fa',
    card: isDark ? '#161616' : '#ffffff',
    text: isDark ? '#f4f4f5' : '#18181b',
    textMuted: isDark ? '#71717a' : '#a1a1aa',
    border: isDark ? '#27272a' : '#e4e4e7',
    accent: isDark ? '#ffffff' : '#000000',
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* HEADER SETTINGS */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <FontAwesome5 name="arrow-left" size={16} color={colors.accent} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.accent }]}>SETTINGS</Text>
        <View style={{ width: 40 }} /> 
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* SECTION: PREFERENCES */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>PREFERENCES</Text>
          <View style={[styles.settingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <FontAwesome5 name={isDark ? "moon" : "sun"} size={16} color={colors.accent} />
                <Text style={[styles.settingText, { color: colors.accent }]}>Dark Mode</Text>
              </View>
              <Switch 
                value={isDark} 
                onValueChange={toggleTheme}
                trackColor={{ false: '#d4d4d8', true: '#3f3f46' }}
                thumbColor={isDark ? '#ffffff' : '#000000'}
              />
            </View>
          </View>
        </View>

        {/* SECTION: ABOUT (Konten dari Footer Web) */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ABOUT APPLICATION</Text>
          <View style={[styles.aboutCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.aboutTitle, { color: colors.accent }]}>Naintech Documentation</Text>
            <Text style={[styles.aboutDesc, { color: colors.textMuted }]}>
              Panduan langkah-demi-langkah administrasi sistem Debian Server 2025. 
              Dirancang untuk memberikan akses cepat dokumentasi teknis dalam genggaman.
            </Text>
            
            <Text style={[styles.copyright, { color: colors.textMuted }]}>
              © 2025 NAIN. ALL RIGHTS RESERVED.
            </Text>

            {/* SOCIAL LINKS (Dari Footer Web) */}
            <View style={[styles.socialRow, { borderTopColor: colors.border }]}>
              <TouchableOpacity onPress={() => Linking.openURL('https://github.com/zhul001')} style={styles.socialBtn}>
                <FontAwesome5 name="github" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => Linking.openURL('https://www.instagram.com/nain.nz')} style={styles.socialBtn}>
                <FontAwesome5 name="instagram" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => Linking.openURL('https://wa.me/message/PHPRQOCZTB44G1')} style={styles.socialBtn}>
                <FontAwesome5 name="whatsapp" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, marginTop: 20 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 15, 
    borderBottomWidth: 1 
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 14, fontWeight: '900', letterSpacing: 2 },
  scrollContent: { padding: 25 },
  section: { marginBottom: 30 },
  sectionLabel: { fontSize: 10, fontWeight: '900', color: '#a1a1aa', letterSpacing: 2, marginBottom: 15 },
  settingCard: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 20 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 60 },
  settingInfo: { flexDirection: 'row', alignItems: 'center' },
  settingText: { fontSize: 16, fontWeight: 'bold', marginLeft: 15 },
  aboutCard: { borderRadius: 24, borderWidth: 1, padding: 25 },
  aboutTitle: { fontSize: 18, fontWeight: '900', marginBottom: 10 },
  aboutDesc: { fontSize: 14, lineHeight: 22, marginBottom: 20 },
  copyright: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 25, opacity: 0.6 },
  socialRow: { flexDirection: 'row', paddingTop: 20, borderTopWidth: 1, gap: 25 },
  socialBtn: { opacity: 0.8 }
});