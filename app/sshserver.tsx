import { Colors } from '@/app/constants/Colors';
import { FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router';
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

export default function SSHServerPage() {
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
            <Text style={styles.badgeText}>SSH SERVER GUIDE</Text>
          </View>
          <Text style={[styles.title, { color: theme.accent }]}>
            Install{"\n"}
            <Text style={{ color: theme.textMuted }}>SSH Server</Text>
          </Text>
          <Text style={[styles.description, { color: theme.textMuted }]}>
            Panduan instalasi dan pengujian OpenSSH Server untuk akses remote terminal.
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.sectionDivider}>
            <Text style={styles.sectionDividerText}>LANGKAH INSTALASI & KONFIGURASI</Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
          </View>

          {/* Step 1 */}
          <StepComponent 
            id={1}
            title="Instal OpenSSH Server"
            command="sudo apt install openssh-server -y"
            description="Jalankan perintah tersebut untuk menginstal paket server SSH pada sistem Anda."
            onCopy={copyToClipboard}
            copiedId={copiedId}
            theme={theme}
          />

          

          {/* Step 2 */}
          <StepComponent 
            id={2}
            title="Test SSH Server"
            command="ssh username@192.168.1.28"
            description={
              <Text>
                Kamu bisa tes langsung dari terminal atau menggunakan aplikasi seperti{' '}
                <Text 
                  style={styles.link} 
                  onPress={() => Linking.openURL('https://mobaxterm.mobatek.net/download.html')}
                >
                  MobaXterm
                </Text>.
              </Text>
            }
            notes={[
              "Are you sure you want to continue connecting (yes/no)?, ketik yes",
              "Lalu masukkan password user pada server ketika diminta."
            ]}
            onCopy={copyToClipboard}
            copiedId={copiedId}
            theme={theme}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Modular Step Component ---

const StepComponent = ({ id, title, command, description, notes, onCopy, copiedId, theme }: any) => {
  const currentCopiedId = `cmd-${id}`;
  const isCopied = copiedId === currentCopiedId;

  return (
    <View style={styles.stepContainer}>
      <View style={styles.stepHeader}>
        <View style={[styles.stepCircle, { backgroundColor: theme.accent === '#000000' ? '#000' : '#fff' }]}>
          <Text style={[styles.stepNum, { color: theme.bg }]}>{id}</Text>
        </View>
        <Text style={[styles.stepTitle, { color: theme.accent }]}>{title}</Text>
      </View>

      <View style={styles.stepBody}>
        {description && <View style={styles.descWrapper}><Text style={[styles.descText, { color: theme.textMuted }]}>{description}</Text></View>}

        <View style={[styles.codeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={[styles.codeHeader, { borderBottomColor: theme.border }]}>
            <Text style={styles.codeLabel}>PERINTAH TERMINAL</Text>
            <TouchableOpacity onPress={() => onCopy(command, currentCopiedId)}>
              <FontAwesome5 name={isCopied ? "check" : "copy"} size={12} color={isCopied ? "#22c55e" : theme.textMuted} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.codeText, { color: theme.accent }]}>{command}</Text>
        </View>

        {notes && (
          <View style={[styles.notesCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {notes.map((note: string, idx: number) => (
              <View key={idx} style={styles.noteRow}>
                <View style={[styles.noteDot, { backgroundColor: theme.accent }]} />
                <Text style={[styles.noteText, { color: theme.textMuted }]}>{note}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 60, marginTop: 20 },
  header: { padding: 25, paddingTop: 30 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 9, fontWeight: 'bold', color: '#71717a', letterSpacing: 1.5 },
  title: { fontSize: 38, fontWeight: '900', letterSpacing: -1.5, lineHeight: 42 },
  description: { fontSize: 15, marginTop: 12, lineHeight: 22 },
  content: { paddingHorizontal: 25 },
  sectionDivider: { flexDirection: 'row', alignItems: 'center', marginBottom: 25, marginTop: 10 },
  sectionDividerText: { fontSize: 10, fontWeight: '900', color: '#a1a1aa', letterSpacing: 1.5, marginRight: 15 },
  dividerLine: { flex: 1, height: 1 },
  stepContainer: { marginBottom: 35 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepCircle: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepNum: { fontSize: 16, fontWeight: 'bold' },
  stepTitle: { fontSize: 20, fontWeight: 'bold', letterSpacing: -0.5 },
  stepBody: { paddingLeft: 2 },
  descWrapper: { marginBottom: 12 },
  descText: { fontSize: 14, lineHeight: 22 },
  link: { textDecorationLine: 'underline', fontWeight: 'bold' },
  codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1 },
  codeLabel: { fontSize: 9, fontWeight: 'bold', color: '#a1a1aa' },
  codeText: { padding: 18, fontSize: 13, fontFamily: 'monospace' },
  notesCard: { marginTop: 15, padding: 18, borderRadius: 16, borderWidth: 1 },
  noteRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  noteDot: { width: 5, height: 5, borderRadius: 2.5, marginTop: 7, marginRight: 12 },
  noteText: { flex: 1, fontSize: 13, lineHeight: 20 }
});