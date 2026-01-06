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

export default function NetworkDebianPage() {
  const [isDark, setIsDark] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sync Tema dari Storage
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
        {/* Header Section */}
        <View style={styles.header}>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={styles.badgeText}>PANDUAN LANGKAH-DEMI-LANGKAH</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            Konfigurasi{"\n"}
            <Text style={{ color: theme.textMuted }}>Antarmuka Jaringan</Text>
          </Text>
        </View>

        {/* Tabel Referensi IP */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>REFERENSI KELAS IP ADDRESS</Text>
            <View style={[styles.line, { backgroundColor: theme.border }]} />
          </View>
          
          <View style={[styles.tableCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[styles.tableHeader, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
              <Text style={styles.tableHeaderText}>Kelas</Text>
              <Text style={styles.tableHeaderText}>Rentang IP</Text>
              <Text style={styles.tableHeaderText}>Subnet</Text>
            </View>
            <TableRow label="Kelas A" range="1.0.0.0 – 126.x" subnet="255.0.0.0 (/8)" colors={theme} />
            <TableRow label="Kelas B" range="128.0.0.0 – 191.x" subnet="255.255.0.0 (/16)" colors={theme} />
            <TableRow label="Kelas C" range="192.0.0.0 – 223.x" subnet="255.255.255.0 (/24)" colors={theme} last />
          </View>
        </View>

        {/* Langkah 1: VirtualBox */}
        <StepCard 
          num="1" 
          title="Pengaturan Adapter VirtualBox" 
          colors={theme}
          desc={[
            "Buka Settings → Network",
            "Adapter 1: Atur ke NAT",
            "Adapter 2: Host-Only → Mode Promiscuous: Allow All"
          ]}
        />

        {/* Langkah 2: Code Config */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepCircle}><Text style={styles.stepNum}>2</Text></View>
            <Text style={[styles.stepTitle, { color: theme.accent }]}>Konfigurasi IP Address</Text>
          </View>
          
          <CodeBlock 
            title="Perintah Terminal" 
            id="cmd-1" 
            code="nano /etc/network/interfaces" 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'cmd-1'}
            colors={theme}
          />
          <CodeBlock 
            title="Isi Konfigurasi" 
            id="cmd-2" 
            code={`allow-hotplug enp0s3\niface enp0s3 inet dhcp\n\nauto enp0s8\niface enp0s8 inet static\n  address 192.168.10.28\n  netmask 255.255.255.0`} 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'cmd-2'}
            colors={theme}
          />
        </View>

        {/* Langkah 3: Restart */}
        <View style={styles.section}>
           <View style={styles.sectionHeader}>
            <View style={styles.stepCircle}><Text style={styles.stepNum}>3</Text></View>
            <Text style={[styles.stepTitle, { color: theme.accent }]}>Restart Jaringan</Text>
          </View>
          <CodeBlock 
            title="Perintah Restart" 
            id="cmd-restart" 
            code="systemctl restart networking" 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'cmd-restart'}
            colors={theme}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Sub-Components ---

const TableRow = ({ label, range, subnet, colors, last }: any) => (
  <View style={[styles.tableRow, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
    <Text style={[styles.tableCellLabel, { color: colors.accent }]}>{label}</Text>
    <Text style={[styles.tableCell, { color: colors.textMuted }]}>{range}</Text>
    <Text style={[styles.tableCell, { color: colors.textMuted, fontStyle: 'italic' }]}>{subnet}</Text>
  </View>
);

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
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <Text style={[styles.codeText, { color: colors.accent }]}>{code}</Text>
    </ScrollView>
  </View>
);

// --- Styles ---

const styles = StyleSheet.create({
  container: { paddingBottom: 50, marginTop: 20 },
  header: { padding: 25, paddingTop: 30 },
  badge: { 
    alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, 
    borderWidth: 1, borderRadius: 20, marginBottom: 15 
  },
  badgeText: { fontSize: 9, fontWeight: 'bold', color: '#71717a', letterSpacing: 1.5 },
  title: { fontSize: 36, fontWeight: '900', letterSpacing: -1, lineHeight: 40 },
  section: { marginTop: 25, paddingHorizontal: 25 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 10, fontWeight: '900', color: '#a1a1aa', letterSpacing: 2, marginRight: 15 },
  line: { flex: 1, height: 1 },
  tableCard: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  tableHeader: { flexDirection: 'row', padding: 12 },
  tableHeaderText: { flex: 1, fontSize: 10, fontWeight: 'bold', color: '#71717a', textTransform: 'uppercase' },
  tableRow: { flexDirection: 'row', padding: 15 },
  tableCellLabel: { flex: 1, fontSize: 12, fontWeight: 'bold' },
  tableCell: { flex: 1, fontSize: 11, fontFamily: 'monospace' },
  stepCircle: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepNum: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  stepTitle: { fontSize: 18, fontWeight: 'bold' },
  stepCard: { padding: 20, borderRadius: 20, borderWidth: 1 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  bullet: { width: 4, height: 4, borderRadius: 2, marginRight: 10 },
  bulletText: { fontSize: 13, lineHeight: 20 },
  codeCard: { borderRadius: 16, borderWidth: 1, marginTop: 10, overflow: 'hidden' },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1 },
  codeTitle: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa', textTransform: 'uppercase' },
  codeText: { padding: 16, fontSize: 13, fontFamily: 'monospace', lineHeight: 20 }
});