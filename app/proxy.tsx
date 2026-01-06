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

export default function ProxyPage() {
  const [isDark, setIsDark] = useState(false);
  const [isReady, setIsReady] = useState(false); 
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      setIsDark(savedTheme === 'dark');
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

  // Mencegah flash putih
  if (!isReady) {
    return <View style={{ flex: 1, backgroundColor: '#0a0a0a' }} />;
  }

  return (
    <SafeAreaView 
      key={isDark ? 'dark' : 'light'} 
      style={{ flex: 1, backgroundColor: theme.bg }}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      <View style={{ flex: 1, backgroundColor: theme.bg }}>
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          
          {/* Header Section - Ditambah PaddingTop sebagai pengganti Nav */}
          <View style={styles.header}>
            <View style={[styles.badge, { borderColor: theme.border }]}>
              <Text style={[styles.badgeText, { color: theme.textMuted }]}>PROXY SERVER GUIDE</Text>
            </View>
            <Text style={[styles.title, { color: theme.accent }]}>
              Konfigurasi{"\n"}
              <Text style={{ color: theme.textMuted }}>Proxy Server</Text>
            </Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              Panduan install dan konfigurasi Proxy Server menggunakan Squid pada Debian untuk filtering konten.
            </Text>
          </View>

          <View style={styles.content}>
            {/* Step 1 */}
            <StepContainer id={1} title="Install Squid" theme={theme}>
              <CodeBox 
                id="step1" 
                code="apt install squid -y" 
                onCopy={copyToClipboard} 
                copiedId={copiedId} 
                theme={theme} 
              />
            </StepContainer>

            {/* Step 2 */}
            <StepContainer id={2} title="Buat File Daftar Blokir" theme={theme}>
              <Text style={[styles.desc, { color: theme.textMuted }]}>
                Buat dua file terpisah di folder /etc/squid/ untuk manajemen blokir yang rapi.
              </Text>
              
              <View style={styles.subSection}>
                <Text style={[styles.subTitle, { color: theme.accent }]}>• Blokir Domain</Text>
                <CodeBox id="p-1" code="sudo nano /etc/squid/domain_blokir.txt" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} />
                <CodeBox id="p-2" code={`facebook.com\nyoutube.com\ndetik.com`} onCopy={copyToClipboard} copiedId={copiedId} theme={theme} label="ISI FILE" />
              </View>

              <View style={[styles.subSection, { marginTop: 20 }]}>
                <Text style={[styles.subTitle, { color: theme.accent }]}>• Blokir Ekstensi File</Text>
                <CodeBox id="p-3" code="sudo nano /etc/squid/ekstensi_blokir.txt" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} />
                <CodeBox id="p-4" code={`\\.mp4$\n\\.jpg$\n\\.png$\n\\.iso$`} onCopy={copyToClipboard} copiedId={copiedId} theme={theme} label="ISI FILE (REGEX)" />
              </View>
            </StepContainer>

            {/* Step 3 */}
            <StepContainer id={3} title="Konfigurasi Squid.conf" theme={theme}>
              <Text style={[styles.desc, { color: theme.textMuted }]}>
                Tambahkan ACL di atas baris &apos;http_access deny all&apos;:
              </Text>
              <CodeBox 
                id="p-5" 
                code={`acl situs_terlarang dstdomain "/etc/squid/domain_blokir.txt"\nacl file_terlarang urlpath_regex -i "/etc/squid/ekstensi_blokir.txt"\n\nhttp_access deny situs_terlarang\nhttp_access deny file_terlarang\nhttp_access allow all`} 
                onCopy={copyToClipboard} 
                copiedId={copiedId} 
                theme={theme}
                label="SQUID.CONF"
              />
            </StepContainer>

            {/* Step 4 */}
            <StepContainer id={4} title="Restart Layanan" theme={theme}>
              <CodeBox 
                id="step4" 
                code="systemctl restart squid" 
                onCopy={copyToClipboard} 
                copiedId={copiedId} 
                theme={theme} 
              />
            </StepContainer>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// --- Internal Components ---

const StepContainer = ({ id, title, children, theme }: any) => (
  <View style={styles.stepWrapper}>
    <View style={styles.stepHeader}>
      <View style={[styles.stepNumber, { backgroundColor: theme.accent }]}>
        <Text style={{ color: theme.bg, fontWeight: '900', fontSize: 14 }}>{id}</Text>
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
          <Text style={styles.copiedText}>COPIED</Text>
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
  header: { padding: 25, paddingTop: 50 }, // MT sudah disesuaikan di sini
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 9, fontWeight: 'bold', letterSpacing: 1.5 },
  title: { fontSize: 42, fontWeight: '900', letterSpacing: -1.5, lineHeight: 48 },
  subtitle: { fontSize: 16, marginTop: 15, lineHeight: 24 },
  content: { paddingHorizontal: 25, marginTop: 10 },
  stepWrapper: { marginBottom: 35 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepNumber: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  stepTitle: { fontSize: 22, fontWeight: 'bold' },
  stepBody: { paddingLeft: 5 },
  desc: { fontSize: 14, lineHeight: 22, marginBottom: 12 },
  subSection: { paddingLeft: 10 },
  subTitle: { fontSize: 13, fontWeight: 'bold', marginBottom: 8 },
  codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 10 },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 10, borderBottomWidth: 1 },
  codeLabel: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa' },
  copyBtn: { padding: 4 },
  copiedText: { fontSize: 9, fontWeight: 'bold', color: '#22c55e' },
  codeText: { padding: 18, fontSize: 13, fontFamily: 'monospace' },
});