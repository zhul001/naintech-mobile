import { Colors } from '@/app/constants/Colors';
import { FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect, useRouter } from 'expo-router';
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

export default function MailServerGuide() {
  const router = useRouter();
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
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header Section */}
        <View style={styles.header}>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={[styles.badgeText, { color: theme.textMuted }]}>MAIL SERVER GUIDE</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            Konfigurasi{"\n"}
            <Text style={{ color: theme.textMuted }}>Mail Server</Text>
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Panduan install dan konfigurasi Postfix, Dovecot, dan Roundcube.
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>LANGKAH PELAKSANAAN</Text>
            <View style={[styles.headerLine, { backgroundColor: theme.border }]} />
          </View>

          {/* Step 1: Host Prep */}
          <StepContainer id={1} title="Persiapan Host" theme={theme}>
            <CodeBox 
              id="s1" 
              code={`echo "192.168.10.28  mail.nain.com  mail" | sudo tee -a /etc/hosts`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Step 2: Bind9 */}
          <StepContainer id={2} title="Konfigurasi DNS (Bind9)" theme={theme}>
            <Text style={[styles.desc, { color: theme.textMuted }]}>
              Edit File Forward (/etc/bind/db.nain.com):
            </Text>
            <CodeBox 
              id="s2a" 
              label="db.nain.com"
              code={`@   IN   MX  10  mail.nain.com.\nmail IN   A       192.168.10.28`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Step 3: Install */}
          <StepContainer id={3} title="Install Postfix & Dovecot" theme={theme}>
            <Text style={[styles.desc, { color: theme.textMuted }]}>
              Pilih &quot;Internet Site&quot; dan System Mail Name: nain.com saat instalasi.
            </Text>
            <CodeBox 
              id="s3" 
              code={`apt install postfix dovecot-imapd dovecot-pop3d telnet -y`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Step 7: Testing */}
          <StepContainer id={7} title="Test Kirim Mail (SMTP)" theme={theme}>
            <CodeBox 
              id="s7" 
              label="Telnet Port 25"
              code={`telnet 192.168.10.28 25\nmail from:nain\nrcpt to:user2\ndata\ntest pesan\n.\nquit`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Step 10: Apache */}
          <StepContainer id={10} title="Konfigurasi Apache" theme={theme}>
            <CodeBox 
              id="s10" 
              label="mail.conf"
              code={`<VirtualHost *:80>\n  ServerName mail.nain.com\n  DocumentRoot /usr/share/roundcube\n</VirtualHost>`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
            <TouchableOpacity 
              style={styles.linkAction}
              onPress={() => Linking.openURL('http://mail.nain.com')}
            >
              <Text style={[styles.linkText, { color: theme.accent }]}>Akses: http://mail.nain.com</Text>
              <FontAwesome5 name="external-link-alt" size={12} color={theme.accent} />
            </TouchableOpacity>
          </StepContainer>

          {/* --- BAGIAN NAVIGASI LANJUTAN --- */}
          <View style={styles.nextStepsContainer}>
             <View style={styles.sectionHeader}>
                <Text style={styles.sectionHeaderText}>LANGKAH LANJUTAN</Text>
                <View style={[styles.headerLine, { backgroundColor: theme.border }]} />
             </View>
            
            {[
              { title: "SMTP Auth", route: "/mailserver/smtp-auth" },
              { title: "TLS Mail", route: "/mailserver/tls-mail" },
              { title: "Mail Antar VM", route: "/mailserver/antar-vm" },
            ].map((item, index) => (
              <TouchableOpacity 
                key={index}
                style={[styles.nextCard, { backgroundColor: theme.card, borderColor: theme.border }]} 
                onPress={() => router.push(item.route as any)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.nextStepBadge}>NEXT STEP</Text>
                  <Text style={[styles.nextStepTitle, { color: theme.accent }]}>{item.title}</Text>
                </View>
                <View style={[styles.nextStepIcon, { backgroundColor: theme.accent }]}>
                  <FontAwesome5 name="arrow-right" size={12} color={theme.bg} />
                </View>
              </TouchableOpacity>
            ))}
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
        <Text style={{ color: theme.bg, fontWeight: '900' }}>{id}</Text>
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
          <FontAwesome5 name="copy" size={14} color={theme.textMuted} />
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
  header: { padding: 25, paddingTop: 40 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1.5 },
  title: { fontSize: 42, fontWeight: '900', letterSpacing: -1.5, lineHeight: 48 },
  subtitle: { fontSize: 16, marginTop: 15, lineHeight: 24 },
  content: { paddingHorizontal: 25 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginVertical: 25 },
  sectionHeaderText: { fontSize: 11, fontWeight: '900', color: '#a1a1aa', letterSpacing: 2, marginRight: 15 },
  headerLine: { flex: 1, height: 1 },
  stepWrapper: { marginBottom: 35 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepNumber: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  stepTitle: { fontSize: 22, fontWeight: 'bold', letterSpacing: -0.5 },
  stepBody: { paddingLeft: 5 },
  desc: { fontSize: 14, lineHeight: 22, marginBottom: 12 },
  codeCard: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  codeLabel: { fontSize: 10, fontWeight: 'bold', color: '#a1a1aa' },
  copyBtn: { padding: 4 },
  copiedText: { fontSize: 10, fontWeight: 'bold', color: '#22c55e' },
  codeText: { padding: 20, fontSize: 13, fontFamily: 'monospace' },
  linkAction: { flexDirection: 'row', alignItems: 'center', marginTop: 15, gap: 8 },
  linkText: { fontSize: 14, fontWeight: 'bold', textDecorationLine: 'underline' },
  
  // Next Steps Styles
  nextStepsContainer: { marginTop: 20, marginBottom: 40 },
  nextCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 24, borderWidth: 1, marginTop: 12 },
  nextStepBadge: { fontSize: 9, fontWeight: '900', color: '#a1a1aa', letterSpacing: 1, marginBottom: 4 },
  nextStepTitle: { fontSize: 18, fontWeight: 'bold' },
  nextStepIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginLeft: 15 }
});