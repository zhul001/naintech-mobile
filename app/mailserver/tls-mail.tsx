import { Colors } from '@/app/constants/Colors';
import { FontAwesome5 } from '@expo/vector-icons';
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

export default function TLSMailPage() {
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

  if (!isReady) return <View style={{ flex: 1, backgroundColor: '#0a0a0a' }} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header - paddingTop ditingkatkan karena tombol back dihapus */}
        <View style={[styles.header, { paddingTop: 60 }]}>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={[styles.badgeText, { color: theme.textMuted }]}>TRANSPORT LAYER SECURITY</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            TLS <Text style={{ color: theme.textMuted }}>Encryption</Text>
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Mengamankan jalur komunikasi email dengan enkripsi SSL/TLS agar data tidak dapat disadap.
          </Text>
        </View>

        <View style={styles.content}>
          {/* 1. Persiapan Sertifikat */}
          <StepContainer id={1} title="Persiapan Sertifikat" theme={theme}>
             <Text style={[styles.desc, { color: theme.textMuted }]}>
              Pastikan sertifikat snakeoil bawaan Ubuntu tersedia di direktori sistem:
            </Text>
            <CodeBox 
              id="tls1" 
              label="Cek Sertifikat"
              code={`ls /etc/ssl/certs/ssl-cert-snakeoil.pem\nls /etc/ssl/private/ssl-cert-snakeoil.key`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* 2. TLS SMTP */}
          <StepContainer id={2} title="Konfigurasi TLS Postfix" theme={theme}>
            <Text style={[styles.subLabel, { color: theme.accent }]}>A. Wajibkan TLS di master.cf:</Text>
            <CodeBox 
              id="tls2a" 
              label="sudo nano /etc/postfix/master.cf"
              code={`submission inet n - y - - smtpd\n  -o smtpd_sasl_auth_enable=yes\n  -o smtpd_tls_security_level=encrypt\n  -o smtpd_tls_auth_only=yes`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
            <Text style={[styles.subLabel, { color: theme.accent, marginTop: 15 }]}>B. Set Path di main.cf:</Text>
            <CodeBox 
              id="tls2b" 
              label="sudo nano /etc/postfix/main.cf"
              code={`smtpd_tls_cert_file = /etc/ssl/certs/ssl-cert-snakeoil.pem\nsmtpd_tls_key_file = /etc/ssl/private/ssl-cert-snakeoil.key`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* 3. TLS IMAP */}
          <StepContainer id={3} title="Konfigurasi TLS Dovecot" theme={theme}>
            <Text style={[styles.subLabel, { color: theme.accent }]}>A. Aktifkan IMAPS (Port 993):</Text>
            <CodeBox 
              id="tls3a" 
              label="10-master.conf"
              code={`service imap-login {\n  inet_listener imaps {\n    port = 993\n    ssl = yes\n  }\n}`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Status Box */}
          <View style={[styles.statusBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <FontAwesome5 name="shield-alt" size={24} color="#22c55e" style={{ marginBottom: 10 }} />
            <Text style={[styles.statusTitle, { color: theme.accent }]}>STATUS: ENKRIPSI AKTIF</Text>
            <Text style={[styles.statusDesc, { color: theme.textMuted }]}>
              Tanpa TLS, autentikasi sekarang akan ditolak secara otomatis oleh sistem.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Reusable Components ---

const StepContainer = ({ id, title, children, theme }: any) => (
  <View style={styles.stepWrapper}>
    <View style={styles.stepHeader}>
      <View style={[styles.stepNumber, { backgroundColor: theme.accent }]}>
        <Text style={{ color: theme.bg, fontWeight: '900', fontSize: 12 }}>{id}</Text>
      </View>
      <Text style={[styles.stepTitle, { color: theme.accent }]}>{title}</Text>
    </View>
    <View style={styles.stepBody}>{children}</View>
  </View>
);

const CodeBox = ({ id, code, label, onCopy, copiedId, theme }: any) => (
  <View style={[styles.codeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
    <View style={[styles.codeHeader, { borderBottomColor: theme.border, backgroundColor: theme.bg + '50' }]}>
      <Text style={styles.codeLabel}>{label || "TERMINAL"}</Text>
      <TouchableOpacity onPress={() => onCopy(code, id)} style={styles.copyBtn}>
        {copiedId === id ? (
          <Text style={styles.copiedText}>BERHASIL</Text>
        ) : (
          <FontAwesome5 name="copy" size={12} color={theme.textMuted} />
        )}
      </TouchableOpacity>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <Text style={[styles.codeText, { color: theme.accent }]}>{code}</Text>
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  scrollContainer: { paddingBottom: 60 },
  header: { padding: 25 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 9, fontWeight: 'bold', letterSpacing: 1.5 },
  title: { fontSize: 42, fontWeight: '900', letterSpacing: -1.5 },
  subtitle: { fontSize: 16, marginTop: 15, lineHeight: 24 },
  content: { paddingHorizontal: 25 },
  stepWrapper: { marginBottom: 35 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepNumber: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepTitle: { fontSize: 20, fontWeight: 'bold' },
  stepBody: { paddingLeft: 5 },
  subLabel: { fontSize: 13, fontWeight: 'bold', marginBottom: 8 },
  desc: { fontSize: 14, lineHeight: 22, marginBottom: 12 },
  codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 10, borderBottomWidth: 1 },
  codeLabel: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa' },
  copyBtn: { padding: 4 },
  copiedText: { fontSize: 9, fontWeight: 'bold', color: '#22c55e' },
  codeText: { padding: 15, fontSize: 12, fontFamily: 'monospace' },
  statusBox: { padding: 30, borderRadius: 32, borderWidth: 1, alignItems: 'center', marginTop: 20 },
  statusTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  statusDesc: { fontSize: 12, textAlign: 'center', marginTop: 5 }
});