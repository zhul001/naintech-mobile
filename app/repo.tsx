import { Colors } from '@/app/constants/Colors';
import { FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router';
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

export default function RepoPage() {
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

  const repoData = [
    {
      id: "debian-13",
      version: "Debian 13 (Trixie)",
      content: `deb http://deb.debian.org/debian trixie main contrib non-free non-free-firmware\ndeb http://security.debian.org/debian-security trixie-security main contrib non-free non-free-firmware\ndeb http://deb.debian.org/debian trixie-updates main contrib non-free non-free-firmware`
    },
    {
      id: "debian-12",
      version: "Debian 12 (Bookworm)",
      content: `deb http://deb.debian.org/debian bookworm main contrib non-free non-free-firmware\ndeb http://security.debian.org/debian-security bookworm-security main contrib non-free non-free-firmware\ndeb http://deb.debian.org/debian bookworm-updates main contrib non-free non-free-firmware`
    },
    {
      id: "debian-11",
      version: "Debian 11 (Bullseye)",
      content: `deb http://deb.debian.org/debian bullseye main contrib non-free\ndeb http://security.debian.org/debian-security bullseye-security main contrib non-free\ndeb http://deb.debian.org/debian bullseye-updates main contrib non-free`
    }
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={styles.badgeText}>PACKAGE MANAGEMENT</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            Konfigurasi{"\n"}
            <Text style={{ color: theme.textMuted }}>Repositori APT</Text>
          </Text>
          <Text style={[styles.description, { color: theme.textMuted }]}>
            Daftar sumber paket resmi Debian. Pastikan memilih versi yang sesuai dengan sistem Anda.
          </Text>
        </View>

        {/* Step 1: Perintah Buka File */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepCircle}><Text style={styles.stepNum}>1</Text></View>
            <Text style={[styles.stepTitle, { color: theme.accent }]}>Buka Berkas sources.list</Text>
          </View>
          <CodeBlock 
            title="Perintah Terminal" 
            id="open-file" 
            code="nano /etc/apt/sources.list" 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'open-file'}
            colors={theme}
          />
        </View>

        {/* Repositori List */}
        <View style={styles.section}>
          <View style={styles.subHeader}>
            <Text style={styles.subTitleText}>SALIN & TEMPEL VERSI DEBIAN</Text>
            <View style={[styles.line, { backgroundColor: theme.border }]} />
          </View>

          {repoData.map((repo) => (
            <View key={repo.id} style={styles.repoItem}>
              <View style={styles.repoLabelRow}>
                <View style={[styles.dot, { backgroundColor: theme.accent }]} />
                <Text style={[styles.repoVersion, { color: theme.accent }]}>{repo.version}</Text>
              </View>
              <CodeBlock 
                title="Isi sources.list" 
                id={repo.id} 
                code={repo.content} 
                onCopy={copyToClipboard}
                isCopied={copiedId === repo.id}
                colors={theme}
              />
            </View>
          ))}
        </View>

        {/* Step 2: Refresh Database */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepCircle}><Text style={styles.stepNum}>2</Text></View>
            <Text style={[styles.stepTitle, { color: theme.accent }]}>Perbarui Database Paket</Text>
          </View>
          <CodeBlock 
            title="Perintah Terminal" 
            id="apt-update" 
            code="apt update" 
            onCopy={copyToClipboard}
            isCopied={copiedId === 'apt-update'}
            colors={theme}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Internal CodeBlock Component ---

const CodeBlock = ({ title, code, onCopy, id, isCopied, colors }: any) => (
  <View style={[styles.codeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
    <View style={[styles.codeHeader, { borderBottomColor: colors.border }]}>
      <Text style={styles.codeTitle}>{title}</Text>
      <TouchableOpacity onPress={() => onCopy(code, id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <FontAwesome5 name={isCopied ? "check" : "copy"} size={12} color={isCopied ? "#22c55e" : colors.textMuted} />
      </TouchableOpacity>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <Text style={[styles.codeText, { color: colors.accent }]}>{code}</Text>
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  container: { paddingBottom: 60, marginTop: 20 },
  header: { padding: 25, paddingTop: 30 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 9, fontWeight: 'bold', color: '#71717a', letterSpacing: 1.5 },
  title: { fontSize: 36, fontWeight: '900', letterSpacing: -1, lineHeight: 42 },
  description: { fontSize: 14, marginTop: 10, lineHeight: 22, opacity: 0.8 },
  section: { marginTop: 30, paddingHorizontal: 25 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepCircle: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepNum: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  stepTitle: { fontSize: 20, fontWeight: 'bold' },
  subHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, marginTop: 10 },
  subTitleText: { fontSize: 10, fontWeight: '900', color: '#a1a1aa', letterSpacing: 2, marginRight: 15 },
  line: { flex: 1, height: 1 },
  repoItem: { marginBottom: 25 },
  repoLabelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 10 },
  repoVersion: { fontSize: 16, fontWeight: 'bold' },
  codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1 },
  codeTitle: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa', textTransform: 'uppercase' },
  codeText: { padding: 18, fontSize: 13, fontFamily: 'monospace', lineHeight: 20 }
});