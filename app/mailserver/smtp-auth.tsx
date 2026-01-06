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

export default function SMTPAuthPage() {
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
        {/* Header Section - paddingTop: 60 untuk mengganti Nav */}
        <View style={[styles.header, { paddingTop: 60 }]}>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={[styles.badgeText, { color: theme.textMuted }]}>MAIL SERVER SECURITY</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            SMTP{"\n"}
            <Text style={{ color: theme.textMuted }}>Authentication</Text>
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Mengaktifkan mekanisme autentikasi SASL melalui Dovecot untuk mengamankan pengiriman email melalui port 587.
          </Text>
        </View>

        <View style={styles.content}>
          {/* Step 1 */}
          <StepContainer id={1} title="Instalasi Paket SASL" theme={theme}>
            <CodeBox 
              id="step1" 
              code="sudo apt install sasl2-bin libsasl2-modules -y"
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Step 2 */}
          <StepContainer id={2} title="Hubungkan Postfix ke Dovecot" theme={theme}>
            <Text style={[styles.desc, { color: theme.textMuted }]}>
              Tambahkan konfigurasi berikut ke dalam /etc/postfix/main.cf:
            </Text>
            <CodeBox 
              id="step2" 
              label="Edit /etc/postfix/main.cf"
              code={`smtpd_sasl_type = dovecot\nsmtpd_sasl_path = private/auth\nsmtpd_sasl_auth_enable = yes\nsmtpd_sasl_security_options = noanonymous\nsmtpd_recipient_restrictions = permit_sasl_authenticated, reject_unauth_destination`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Step 3 */}
          <StepContainer id={3} title="Aktifkan Socket Auth" theme={theme}>
            <Text style={[styles.desc, { color: theme.textMuted }]}>
              Edit /etc/dovecot/conf.d/10-master.conf pada bagian service auth:
            </Text>
            <CodeBox 
              id="step3" 
              label="10-master.conf"
              code={`service auth {\n  unix_listener /var/spool/postfix/private/auth {\n    mode = 0660\n    user = postfix\n    group = postfix\n  }\n}`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Step 6 - Pengujian */}
          <StepContainer id={4} title="Pengujian Manual (Base64)" theme={theme}>
            <Text style={[styles.desc, { color: theme.textMuted }]}>
              Generate user & password ke format Base64 untuk pengetesan manual:
            </Text>
            <CodeBox 
              id="step6a" 
              label="Generate Base64"
              code={`echo -n "user1" | base64\necho -n "password_anda" | base64`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
            
            <View style={[styles.resultCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.resultTitle, { color: theme.accent }]}>Hasil yang diharapkan:</Text>
              <Text style={styles.resultText}>
                334 VXNlcm5hbWU6 (User diminta){"\n"}
                235 2.7.0 Authentication successful
              </Text>
            </View>
          </StepContainer>

          {/* Step 7 */}
          <StepContainer id={5} title="Konfigurasi Roundcube" theme={theme}>
            <CodeBox 
              id="step7" 
              label="config.inc.php"
              code={`$config['smtp_host'] = 'localhost:587';\n$config['smtp_user'] = '%u';\n$config['smtp_pass'] = '%p';`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Verification Footer */}
          <View style={[styles.footerCard, { backgroundColor: theme.accent }]}>
             <Text style={[styles.footerTitle, { color: theme.bg }]}>VERIFIKASI AKHIR</Text>
             <Text style={[styles.footerDesc, { color: theme.bg }]}>
                Login ke Roundcube. Jika password salah, pengiriman email harus ditolak secara otomatis oleh server melalui relay restriction.
             </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Internal Components ---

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
  title: { fontSize: 42, fontWeight: '900', letterSpacing: -1.5, lineHeight: 48 },
  subtitle: { fontSize: 16, marginTop: 15, lineHeight: 24 },
  content: { paddingHorizontal: 25 },
  stepWrapper: { marginBottom: 35 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepNumber: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepTitle: { fontSize: 20, fontWeight: 'bold' },
  stepBody: { paddingLeft: 5 },
  desc: { fontSize: 14, lineHeight: 22, marginBottom: 12 },
  codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 10 },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 10, borderBottomWidth: 1 },
  codeLabel: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa' },
  copyBtn: { padding: 4 },
  copiedText: { fontSize: 9, fontWeight: 'bold', color: '#22c55e' },
  codeText: { padding: 15, fontSize: 12, fontFamily: 'monospace' },
  resultCard: { padding: 15, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', marginTop: 10 },
  resultTitle: { fontSize: 11, fontWeight: 'bold', marginBottom: 5 },
  resultText: { fontSize: 11, color: '#22c55e', fontFamily: 'monospace', lineHeight: 18 },
  footerCard: { padding: 30, borderRadius: 32, marginTop: 20 },
  footerTitle: { fontSize: 18, fontWeight: '900', marginBottom: 8 },
  footerDesc: { fontSize: 13, lineHeight: 20, opacity: 0.9 }
});