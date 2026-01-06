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

export default function NetworkUbuntuPage() {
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
            <Text style={styles.badgeText}>PANDUAN LANGKAH-DEMI-LANGKAH (UBUNTU)</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            Konfigurasi{"\n"}
            <Text style={{ color: theme.textMuted }}>Netplan Ubuntu</Text>
          </Text>
        </View>

        {/* Langkah 1: Adapter (Sama dengan Debian) */}
        <StepCard 
          num="1" 
          title="Pengaturan Adapter VirtualBox" 
          colors={theme}
          desc={[
            "Buka Settings → Network",
            "Adapter 1: NAT",
            "Adapter 2: Host-Only → Promiscuous: Allow All"
          ]}
        />

        {/* Langkah 2: YAML Config */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepCircle}><Text style={styles.stepNum}>2</Text></View>
            <Text style={[styles.stepTitle, { color: theme.accent }]}>Konfigurasi Netplan (YAML)</Text>
          </View>

          <Text style={[styles.infoText, { color: theme.textMuted }]}>
            Masuk ke direktori netplan dan cek nama file `.yaml` yang ada:
          </Text>

          <CodeBlock 
            title="Navigasi & Cek File" 
            id="ubu-1" 
            code={`cd /etc/netplan\nls`} 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'ubu-1'}
            colors={theme}
          />

          <View style={[styles.warningBox, { backgroundColor: isDark ? '#2a1a00' : '#fff9eb', borderColor: '#f59e0b' }]}>
             <FontAwesome5 name="exclamation-triangle" size={12} color="#f59e0b" />
             <Text style={styles.warningText}>
               Netplan sangat sensitif terhadap spasi. Gunakan spasi, jangan gunakan TAB untuk indentasi.
             </Text>
          </View>

          <CodeBlock 
            title="Isi Konfigurasi (YAML)" 
            id="ubu-2" 
            code={`network:\n  version: 2\n  renderer: networkd\n  ethernets:\n    enp0s3:\n      dhcp4: true\n    enp0s8:\n      addresses:\n        - 192.168.10.28/24`} 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'ubu-2'}
            colors={theme}
          />
        </View>

        {/* Langkah 3: Apply */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepCircle}><Text style={styles.stepNum}>3</Text></View>
            <Text style={[styles.stepTitle, { color: theme.accent }]}>Terapkan Perubahan</Text>
          </View>
          <CodeBlock 
            title="Apply Netplan" 
            id="ubu-3" 
            code="sudo netplan apply" 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'ubu-3'}
            colors={theme}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Internal Components ---

const StepCard = ({ num, title, desc, colors }: any) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <View style={styles.stepCircle}><Text style={styles.stepNum}>{num}</Text></View>
      <Text style={[styles.stepTitle, { color: colors.accent }]}>{title}</Text>
    </View>
    <View style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {desc.map((item: string, i: number) => (
        <View key={i} style={styles.bulletRow}>
          <View style={[styles.bullet, { backgroundColor: colors.accent }]} />
          <Text style={[styles.bulletText, { color: colors.textMuted }]}>{item}</Text>
        </View>
      ))}
    </View>
  </View>
);

const CodeBlock = ({ title, code, onCopy, id, isCopied, colors }: any) => (
  <View style={[styles.codeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
    <View style={[styles.codeHeader, { borderBottomColor: colors.border }]}>
      <Text style={styles.codeTitle}>{title}</Text>
      <TouchableOpacity onPress={() => onCopy(code, id)}>
        <FontAwesome5 name={isCopied ? "check" : "copy"} size={12} color={isCopied ? "#22c55e" : colors.textMuted} />
      </TouchableOpacity>
    </View>
    <Text style={[styles.codeText, { color: colors.accent }]}>{code}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { paddingBottom: 50, marginTop: 20 },
  header: { padding: 25, paddingTop: 30 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 8, fontWeight: 'bold', color: '#71717a', letterSpacing: 1 },
  title: { fontSize: 36, fontWeight: '900', letterSpacing: -1, lineHeight: 40 },
  section: { marginTop: 25, paddingHorizontal: 25 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepCircle: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepNum: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  stepTitle: { fontSize: 18, fontWeight: 'bold' },
  stepCard: { padding: 20, borderRadius: 20, borderWidth: 1 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  bullet: { width: 4, height: 4, borderRadius: 2, marginRight: 10 },
  bulletText: { fontSize: 13, lineHeight: 20 },
  infoText: { fontSize: 13, marginBottom: 10, lineHeight: 20 },
  warningBox: { flexDirection: 'row', padding: 15, borderRadius: 12, borderWidth: 1, marginTop: 15, alignItems: 'center', gap: 10 },
  warningText: { flex: 1, fontSize: 11, color: '#b45309', fontWeight: '600' },
  codeCard: { borderRadius: 16, borderWidth: 1, marginTop: 10, overflow: 'hidden' },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1 },
  codeTitle: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa', textTransform: 'uppercase' },
  codeText: { padding: 16, fontSize: 13, fontFamily: 'monospace' }
});