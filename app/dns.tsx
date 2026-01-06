import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar 
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/app/constants/Colors';

export default function DnsPage() {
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
            <Text style={{ color: theme.textMuted }}>DNS Server Bind9</Text>
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.sectionDivider}>
            <Text style={styles.sectionDividerText}>LANGKAH PELAKSANAAN</Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
          </View>

          {/* Step 1 & 2 - Grid style with 2 columns simplified for mobile stack */}
          <StepHeader num={1} title="Update dan Install Bind9" theme={theme} />
          <CodeBlock 
            title="Perintah Terminal" 
            id="copy-1" 
            code="apt update && apt install bind9 -y" 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'copy-1'}
            theme={theme}
          />

          <StepHeader num={2} title="Masuk ke Direktori Bind" theme={theme} />
          <CodeBlock 
            title="Perintah Terminal" 
            id="copy-2" 
            code="cd /etc/bind" 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'copy-2'}
            theme={theme}
          />

          

          <StepHeader num={3} title="Konfigurasi Zone" theme={theme} />
          <Text style={[styles.stepDesc, { color: theme.textMuted }]}>
            Tambahkan baris berikut di paling bawah file named.conf.local:
          </Text>
          <CodeBlock 
            title="Isi Konfigurasi" 
            id="copy-3" 
            code={`zone "nain.com" {\n    type master;\n    file "/etc/bind/db.nain";\n};\n\nzone "10.168.192.in-addr.arpa" {\n    type master;\n    file "/etc/bind/db.ip";\n};`} 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'copy-3'}
            theme={theme}
          />

          <StepHeader num={4} title="Membuat DNS Zone Forward" theme={theme} />
          <Text style={[styles.stepDesc, { color: theme.textMuted }]}>
            Sekarang kita buat file zone forward yang memetakan domain ke IP server:
          </Text>
          <CodeBlock title="Perintah" id="copy-4-cmd" code="nano db.nain" onCopy={copyToClipboard} isCopied={copiedId === 'copy-4-cmd'} theme={theme} />
          <View style={{ height: 10 }} />
          <CodeBlock 
            title="Isi Konfigurasi" 
            id="copy-4-cfg" 
            code={`$TTL    604800\n@       IN      SOA     nain.com. root.nain.com. (\n                              2         ; Serial\n                         604800         ; Refresh\n                          86400         ; Retry\n                        2419200         ; Expire\n                         604800 )       ; Negative Cache TTL\n;\n@       IN      NS      nain.com.\n@       IN      A       192.168.10.28\nwww     IN      A       192.168.10.28`} 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'copy-4-cfg'}
            theme={theme}
          />

          {/* Test Section */}
          <View style={[styles.testSection, { borderTopColor: theme.border }]}>
            <StepHeader num={8} title="Pengujian" theme={theme} />
            
            <Text style={[styles.subTestTitle, { color: theme.accent }]}>Tes Domain</Text>
            <CodeBlock 
              title="Perintah Terminal" 
              id="test-1" 
              code="nslookup nain.com" 
              output={`Server:         192.168.10.28\nAddress:        192.168.10.28#53\n\nName:   nain.com\nAddress: 192.168.10.28`}
              onCopy={copyToClipboard}
              isCopied={copiedId === 'test-1'}
              theme={theme}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Sub Components ---

const StepHeader = ({ num, title, theme }: any) => (
  <View style={styles.stepHeader}>
    <View style={[styles.stepCircle, { backgroundColor: theme.accent === '#000000' ? '#000' : '#fff' }]}>
      <Text style={[styles.stepNum, { color: theme.bg }]}>{num}</Text>
    </View>
    <Text style={[styles.stepTitle, { color: theme.accent }]}>{title}</Text>
  </View>
);

const CodeBlock = ({ title, code, output, onCopy, id, isCopied, theme }: any) => (
  <View style={styles.codeGroup}>
    <View style={[styles.codeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={[styles.codeHeader, { borderBottomColor: theme.border }]}>
        <Text style={styles.codeLabel}>{title}</Text>
        <TouchableOpacity onPress={() => onCopy(code, id)}>
          <FontAwesome5 name={isCopied ? "check" : "copy"} size={12} color={isCopied ? "#22c55e" : theme.textMuted} />
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Text style={[styles.codeText, { color: theme.accent }]}>{code}</Text>
      </ScrollView>
    </View>

    {output && (
      <View style={[styles.codeCard, { backgroundColor: theme.card, borderColor: theme.border, marginTop: 10 }]}>
        <View style={[styles.codeHeader, { borderBottomColor: theme.border }]}>
          <Text style={styles.codeLabel}>HASIL OUTPUT</Text>
        </View>
        <Text style={[styles.codeText, { color: theme.textMuted, fontSize: 12 }]}>{output}</Text>
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: { paddingBottom: 60, marginTop: 20 },
  header: { padding: 25, paddingTop: 40 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 9, fontWeight: 'bold', color: '#71717a', letterSpacing: 1.2 },
  title: { fontSize: 36, fontWeight: '900', letterSpacing: -1.5, lineHeight: 42 },
  content: { paddingHorizontal: 25 },
  sectionDivider: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  sectionDividerText: { fontSize: 10, fontWeight: '900', color: '#a1a1aa', letterSpacing: 1.5, marginRight: 15 },
  dividerLine: { flex: 1, height: 1 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 12 },
  stepCircle: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepNum: { fontSize: 16, fontWeight: 'bold' },
  stepTitle: { fontSize: 18, fontWeight: 'bold', flex: 1 },
  stepDesc: { fontSize: 13, lineHeight: 20, marginBottom: 15, paddingHorizontal: 5 },
  codeGroup: { marginBottom: 20 },
  codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1 },
  codeLabel: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa' },
  codeText: { padding: 16, fontSize: 13, fontFamily: 'monospace' },
  testSection: { marginTop: 40, paddingTop: 30, borderTopWidth: 1 },
  subTestTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 10, marginTop: 10 }
});