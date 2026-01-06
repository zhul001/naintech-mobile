import { Colors } from '@/app/constants/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router'; // useRouter dihapus
import React, { useCallback, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function FTPPage() {
  const [isDark, setIsDark] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme !== null) setIsDark(savedTheme === 'dark');
    } catch {
      console.log("Error loading theme");
    } finally {
      setIsReady(true);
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

  const steps = [
    {
      id: 1,
      title: "Install vsftpd",
      command: "apt install vsftpd -y",
      description: "Langkah awal adalah menginstall paket vsftpd (Very Secure FTP Daemon)."
    },
    {
      id: 2,
      title: "Konfigurasi vsftpd",
      command: "nano /etc/vsftpd.conf",
      description: "Aktifkan fitur tulis (upload) karena secara default FTP hanya mengizinkan baca (download).",
      notes: [
        "local_enable=YES",
        "write_enable=YES",
        "local_umask=022"
      ]
    },
    {
      id: 3,
      title: "Restart Layanan",
      command: "systemctl restart vsftpd",
      description: "Terapkan perubahan konfigurasi dengan memulai ulang layanan."
    },
    {
      id: 4,
      title: "Tes FTP Server",
      command: "ftp 192.168.10.28",
      description: "Gunakan perintah di bawah ini setelah berhasil login:",
      notes: [
        "put: Upload file ke server",
        "get: Download file dari server",
        "ls: Lihat isi folder server",
        "quit: Keluar dari sesi FTP"
      ]
    }
  ];

  if (!isReady) return <View style={{ flex: 1, backgroundColor: '#0a0a0a' }} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header - paddingTop disesuaikan karena Nav dihapus */}
        <View style={styles.header}>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={[styles.badgeText, { color: theme.textMuted }]}>FTP SERVER GUIDE</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            Konfigurasi{"\n"}
            <Text style={{ color: theme.textMuted }}>FTP Server</Text>
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Panduan install dan konfigurasi FTP Server menggunakan vsftpd pada Debian untuk transfer file yang efisien.
          </Text>
        </View>

        <View style={styles.content}>
          {steps.map((step) => (
            <View key={step.id} style={styles.stepWrapper}>
              <View style={styles.stepHeader}>
                <View style={[styles.stepNumber, { backgroundColor: theme.accent }]}>
                  <Text style={{ color: theme.bg, fontWeight: '900', fontSize: 14 }}>{step.id}</Text>
                </View>
                <Text style={[styles.stepTitle, { color: theme.accent }]}>{step.title}</Text>
              </View>

              <View style={styles.stepBody}>
                {step.description && (
                  <Text style={[styles.desc, { color: theme.textMuted }]}>{step.description}</Text>
                )}

                {step.command && (
                  <CodeBox 
                    id={`ftp-${step.id}`}
                    label="TERMINAL"
                    code={step.command}
                    onCopy={copyToClipboard}
                    copiedId={copiedId}
                    theme={theme}
                  />
                )}

                {step.notes && (
                  <View style={[styles.notesCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <Text style={[styles.notesTitle, { color: theme.accent }]}>Parameter Penting:</Text>
                    {step.notes.map((note, idx) => (
                      <View key={idx} style={styles.noteRow}>
                        <View style={[styles.dot, { backgroundColor: theme.textMuted }]} />
                        <Text style={[styles.noteText, { color: theme.textMuted }]}>{note}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Internal CodeBox Component (Tanpa FontAwesome5) ---
const CodeBox = ({ id, code, label, onCopy, copiedId, theme }: any) => (
  <View style={[styles.codeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
    <View style={[styles.codeHeader, { borderBottomColor: theme.border, backgroundColor: theme.bg + '50' }]}>
      <Text style={styles.codeLabel}>{label}</Text>
      <TouchableOpacity onPress={() => onCopy(code, id)} style={styles.copyBtn}>
        <Text style={{ 
          fontSize: 9, 
          fontWeight: 'bold', 
          color: copiedId === id ? '#22c55e' : theme.textMuted 
        }}>
          {copiedId === id ? "BERHASIL" : "COPY"}
        </Text>
      </TouchableOpacity>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <Text style={[styles.codeText, { color: theme.accent }]}>{code}</Text>
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  scrollContainer: { paddingBottom: 60 },
  header: { padding: 25, paddingTop: 60 }, // Ditambah paddingTop sebagai pengganti Nav
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 9, fontWeight: 'bold', letterSpacing: 1.5 },
  title: { fontSize: 42, fontWeight: '900', letterSpacing: -1.5, lineHeight: 48 },
  subtitle: { fontSize: 16, marginTop: 15, lineHeight: 24 },
  content: { paddingHorizontal: 25 },
  stepWrapper: { marginBottom: 35 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepNumber: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  stepTitle: { fontSize: 22, fontWeight: 'bold' },
  stepBody: { paddingLeft: 5 },
  desc: { fontSize: 14, lineHeight: 22, marginBottom: 15 },
  codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 15 },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 10, borderBottomWidth: 1 },
  codeLabel: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa' },
  copyBtn: { padding: 4 },
  codeText: { padding: 18, fontSize: 13, fontFamily: 'monospace' },
  notesCard: { padding: 20, borderRadius: 20, borderWidth: 1 },
  notesTitle: { fontSize: 12, fontWeight: 'bold', marginBottom: 10, textTransform: 'uppercase' },
  noteRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dot: { width: 4, height: 4, borderRadius: 2, marginRight: 10 },
  noteText: { fontSize: 13, fontFamily: 'monospace' }
});