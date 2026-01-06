import { Colors } from '@/app/constants/Colors';
import { FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Linking,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function WebServerPage() {
  const [isDark, setIsDark] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme !== null) setIsDark(savedTheme === 'dark');
    } catch {
      console.log("Error loading theme");
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTheme();
    }, [])
  );

  const theme = isDark ? Colors.dark : Colors.light;

  const copyToClipboard = async (text: string, id: string) => {
    await Clipboard.setStringAsync(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={styles.badgeText}>PANDUAN LANGKAH-DEMI-LANGKAH</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            Konfigurasi{"\n"}
            <Text style={{ color: theme.textMuted }}>Web Server LAMP</Text>
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.sectionDivider}>
            <Text style={styles.sectionDividerText}>LANGKAH INSTALASI & KONFIGURASI</Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
          </View>

          

          <StepItem 
            id={1}
            title="Install Apache dan PHP"
            command={"apt update\napt install apache2 php php-mysql libapache2-mod-php -y"}
            description="Uji di browser dengan mengakses IP server. Jika muncul Default Page, Apache sudah berjalan."
            onCopy={copyToClipboard}
            copiedId={copiedId}
            theme={theme}
          />

          <StepItem 
            id={2}
            title="MySQL Repository"
            command={"wget https://dev.mysql.com/get/mysql-apt-config_0.8.36-1_all.deb\ndpkg -i mysql-apt-config_0.8.36-1_all.deb"}
            notes={[
              "Pilih MySQL Server & Cluster",
              "Pilih mysql-8.4.lts",
              "Pilih OK dan jalankan apt update"
            ]}
            onCopy={copyToClipboard}
            copiedId={copiedId}
            theme={theme}
          />

          <StepItem 
            id={5}
            title="Buat Database"
            command={"CREATE DATABASE sekolah;\nUSE sekolah;\nCREATE TABLE siswa (...);"}
            description="Membuat database 'sekolah' dan tabel 'siswa' untuk menyimpan data."
            onCopy={copyToClipboard}
            copiedId={copiedId}
            theme={theme}
          />

          <StepItem 
            id={6}
            title="Membuat Website PHP"
            command={"nano /var/www/html/web/index.php"}
            config={`<?php\n$host = "localhost";\n$user = "root";\n$pass = "root";\n$db = "sekolah";\n\n$conn = new mysqli($host, $user, $pass, $db);...`}
            onCopy={copyToClipboard}
            copiedId={copiedId}
            theme={theme}
          />

          {/* Verification Box */}
          <View style={[styles.verifyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.verifyHeader}>
              <View style={[styles.verifyCircle, { backgroundColor: theme.accent }]}>
                <Text style={{ color: theme.bg, fontWeight: 'bold' }}>7</Text>
              </View>
              <Text style={[styles.verifyTitle, { color: theme.accent }]}>Verifikasi Akhir</Text>
            </View>
            <Text style={[styles.verifyText, { color: theme.textMuted }]}>
              Buka browser di komputer host dan akses alamat berikut:
            </Text>
            <TouchableOpacity onPress={() => Linking.openURL('http://192.168.10.28/web')}>
              <Text style={[styles.urlText, { color: theme.accent }]}>http://192.168.10.28/web</Text>
              <View style={[styles.underline, { backgroundColor: theme.accent }]} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Internal Component ---

const StepItem = ({ id, title, command, description, notes, config, onCopy, copiedId, theme }: any) => {
  return (
    <View style={styles.stepWrapper}>
      <View style={styles.stepHeader}>
        <View style={[styles.stepIcon, { backgroundColor: theme.accent === '#000000' ? '#000' : '#fff' }]}>
          <Text style={{ color: theme.bg, fontWeight: '900' }}>{id}</Text>
        </View>
        <Text style={[styles.stepTitle, { color: theme.accent }]}>{title}</Text>
      </View>

      <View style={styles.stepBody}>
        {command && (
          <View style={[styles.codeCard, { borderColor: theme.border, backgroundColor: theme.card }]}>
            <View style={[styles.codeHeader, { borderBottomColor: theme.border }]}>
              <Text style={styles.codeLabel}>PERINTAH TERMINAL</Text>
              <TouchableOpacity onPress={() => onCopy(command, `cmd-${id}`)}>
                <FontAwesome5 name={copiedId === `cmd-${id}` ? "check" : "copy"} size={12} color={copiedId === `cmd-${id}` ? "#22c55e" : theme.textMuted} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.codeText, { color: theme.accent }]}>{command}</Text>
          </View>
        )}

        {description && <Text style={[styles.descText, { color: theme.textMuted }]}>{description}</Text>}

        {notes && (
          <View style={[styles.notesCard, { borderColor: theme.border }]}>
            {notes.map((n: string, i: number) => (
              <View key={i} style={styles.noteLine}>
                <View style={[styles.dot, { backgroundColor: theme.accent }]} />
                <Text style={[styles.noteText, { color: theme.textMuted }]}>{n}</Text>
              </View>
            ))}
          </View>
        )}

        {config && (
          <View style={[styles.codeCard, { borderColor: theme.border, backgroundColor: theme.card, marginTop: 10 }]}>
            <View style={[styles.codeHeader, { borderBottomColor: theme.border }]}>
              <Text style={styles.codeLabel}>ISI KONFIGURASI</Text>
              <TouchableOpacity onPress={() => onCopy(config, `cfg-${id}`)}>
                <FontAwesome5 name={copiedId === `cfg-${id}` ? "check" : "copy"} size={12} color={copiedId === `cfg-${id}` ? "#22c55e" : theme.textMuted} />
              </TouchableOpacity>
            </View>
            <ScrollView horizontal>
               <Text style={[styles.codeText, { color: theme.accent, fontSize: 11 }]}>{config}</Text>
            </ScrollView>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 40, marginTop: 20 },
  header: { padding: 25, paddingTop: 40 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 9, fontWeight: 'bold', color: '#71717a', letterSpacing: 1.2 },
  title: { fontSize: 36, fontWeight: '900', letterSpacing: -1.5, lineHeight: 42 },
  content: { paddingHorizontal: 25 },
  sectionDivider: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  sectionDividerText: { fontSize: 10, fontWeight: '900', color: '#a1a1aa', letterSpacing: 1.5, marginRight: 15 },
  dividerLine: { flex: 1, height: 1 },
  stepWrapper: { marginBottom: 30 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepIcon: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepTitle: { fontSize: 20, fontWeight: 'bold', letterSpacing: -0.5 },
  stepBody: { paddingLeft: 2 },
  codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 12 },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1 },
  codeLabel: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa' },
  codeText: { padding: 16, fontSize: 13, fontFamily: 'monospace' },
  descText: { fontSize: 13, lineHeight: 20, marginBottom: 10, paddingHorizontal: 5 },
  notesCard: { padding: 15, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
  noteLine: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dot: { width: 4, height: 4, borderRadius: 2, marginRight: 10 },
  noteText: { fontSize: 12 },
  verifyBox: { padding: 25, borderRadius: 24, borderWidth: 1, marginTop: 10 },
  verifyHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  verifyCircle: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  verifyTitle: { fontSize: 18, fontWeight: 'bold' },
  verifyText: { fontSize: 14, lineHeight: 22, marginBottom: 10 },
  urlText: { fontSize: 15, fontWeight: 'bold' },
  underline: { height: 1, width: 160, marginTop: 2 }
});