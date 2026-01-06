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

export default function InterVMMailPage() {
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
        {/* Header Section - paddingTop: 60 sebagai kompensasi nav yang dihapus */}
        <View style={[styles.header, { paddingTop: 60 }]}>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={[styles.badgeText, { color: theme.textMuted }]}>MULTI-SERVER COMMUNICATION</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            Mail <Text style={{ color: theme.textMuted }}>Antar VM</Text>
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Konfigurasi DNS Forwarding agar dua VM dapat saling mengenali dan berkirim email melalui Roundcube maupun Telnet.
          </Text>
        </View>

        <View style={styles.content}>
          {/* Prasyarat Section */}
          <View style={[styles.prereqCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.prereqTitle, { color: theme.accent }]}>Prasyarat Network</Text>
            <View style={styles.prereqItem}>
              <Text style={[styles.prereqText, { color: theme.textMuted }]}>• VM 2: Lakukan konfigurasi identik dengan VM 1.</Text>
            </View>
            <View style={styles.prereqItem}>
              <Text style={[styles.prereqText, { color: theme.textMuted }]}>• Network: Pastikan kedua VM berada dalam satu subnet yang sama agar bisa saling PING.</Text>
            </View>
          </View>

          {/* Step 1: VM 1 */}
          <StepContainer id={1} title="Konfigurasi VM 1 (nain.com)" theme={theme}>
            <Text style={[styles.desc, { color: theme.textMuted }]}>
              Tambahkan zona forward agar VM 1 bisa bertanya tentang tkk.com ke VM 2:
            </Text>
            <CodeBox 
              id="vm1-dns" 
              label="sudo nano /etc/bind/named.conf.local"
              code={`zone "tkk.com" {\n  type forward;\n  forwarders { 192.168.10.30; };\n};`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Step 2: VM 2 */}
          <StepContainer id={2} title="Konfigurasi VM 2 (tkk.com)" theme={theme}>
            <Text style={[styles.desc, { color: theme.textMuted }]}>
              Tambahkan zona forward agar VM 2 bisa bertanya tentang nain.com ke VM 1:
            </Text>
            <CodeBox 
              id="vm2-dns" 
              label="sudo nano /etc/bind/named.conf.local"
              code={`zone "nain.com" {\n  type forward;\n  forwarders { 192.168.10.28; };\n};`}
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
            <CodeBox 
              id="restart-dns" 
              label="RESTART SERVICE"
              code="sudo systemctl restart bind9"
              onCopy={copyToClipboard}
              copiedId={copiedId}
              theme={theme}
            />
          </StepContainer>

          {/* Step 3: Testing */}
          <StepContainer id={3} title="Uji Koneksi & Pengiriman" theme={theme}>
             <View style={[styles.testingCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={styles.testRow}>
                    <FontAwesome5 name="check-circle" size={14} color="#22c55e" />
                    <Text style={[styles.testText, { color: theme.accent }]}>Coba PING domain antar VM.</Text>
                </View>
                <View style={styles.testRow}>
                    <FontAwesome5 name="check-circle" size={14} color="#22c55e" />
                    <Text style={[styles.testText, { color: theme.accent }]}>Kirim email ke user@tkk.com dari Roundcube VM 1.</Text>
                </View>
                <View style={styles.testRow}>
                    <FontAwesome5 name="check-circle" size={14} color="#22c55e" />
                    <Text style={[styles.testText, { color: theme.accent }]}>Gunakan Telnet port 25 untuk debug antar IP.</Text>
                </View>
             </View>
          </StepContainer>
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
  title: { fontSize: 42, fontWeight: '900', letterSpacing: -1.5 },
  subtitle: { fontSize: 16, marginTop: 15, lineHeight: 24 },
  content: { paddingHorizontal: 25 },
  prereqCard: { padding: 20, borderRadius: 24, borderWidth: 1, marginBottom: 30, borderStyle: 'dashed' },
  prereqTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  prereqItem: { marginBottom: 8 },
  prereqText: { fontSize: 12, lineHeight: 18, fontFamily: 'monospace' },
  stepWrapper: { marginBottom: 35 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepNumber: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepTitle: { fontSize: 20, fontWeight: 'bold' },
  stepBody: { paddingLeft: 5 },
  desc: { fontSize: 14, lineHeight: 22, marginBottom: 12 },
  codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 12 },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 10, borderBottomWidth: 1 },
  codeLabel: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa' },
  copyBtn: { padding: 4 },
  copiedText: { fontSize: 9, fontWeight: 'bold', color: '#22c55e' },
  codeText: { padding: 15, fontSize: 12, fontFamily: 'monospace' },
  testingCard: { padding: 20, borderRadius: 20, borderWidth: 1, gap: 12 },
  testRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  testText: { fontSize: 13, fontWeight: '500' }
});