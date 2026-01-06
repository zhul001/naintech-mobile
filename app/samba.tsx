import { Colors } from '@/app/constants/Colors';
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

export default function SambaPage() {
    const [isDark, setIsDark] = useState(false);
    const [isReady, setIsReady] = useState(false); // Tambahkan untuk cegah flash putih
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

    // Tampilkan background gelap saat loading tema
    if (!isReady) {
        return <View style={{ flex: 1, backgroundColor: '#0a0a0a' }} />;
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            <ScrollView contentContainerStyle={styles.scrollContainer}>
                {/* Header - Ditambah PaddingTop agar tidak nempel status bar */}
                <View style={[styles.header, { paddingTop: 60 }]}>
                    <View style={[styles.badge, { borderColor: theme.border }]}>
                        <Text style={[styles.badgeText, { color: theme.textMuted }]}>PANDUAN FILE SHARING</Text>
                    </View>
                    <Text style={[styles.title, { color: theme.accent }]}>
                        Konfigurasi{"\n"}
                        <Text style={{ color: theme.textMuted }}>Samba Server</Text>
                    </Text>
                </View>

                <View style={styles.content}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionLabel}>LANGKAH PELAKSANAAN</Text>
                        <View style={[styles.line, { backgroundColor: theme.border }]} />
                    </View>

                    {/* Grid Layout for Steps 1-4 */}
                    <View style={styles.gridContainer}>
                        <View style={styles.gridRow}>
                            <MiniStep id={1} title="Install Samba" theme={theme}>
                                <CodeBox id="c1" code="apt update && apt install samba -y" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} />
                            </MiniStep>
                            <MiniStep id={2} title="Buat Direktori" theme={theme}>
                                <CodeBox id="c2" code="mkdir -p /samba/shared-nain" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} />
                            </MiniStep>
                        </View>

                        <View style={styles.gridRow}>
                            <MiniStep id={3} title="Atur Izin" theme={theme}>
                                <CodeBox id="c3" code="chmod 777 /samba/shared-nain" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} />
                            </MiniStep>
                            <MiniStep id={4} title="User Samba" theme={theme}>
                                <CodeBox id="c4" code="smbpasswd -a nain" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} />
                            </MiniStep>
                        </View>
                    </View>

                    {/* Full Width Steps */}
                    <StepContainer id={5} title="Konfigurasi smb.conf" theme={theme}>
                        <CodeBox id="c5a" code="nano /etc/samba/smb.conf" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} label="COMMAND" />
                        <CodeBox
                            id="c5b"
                            code={`[shared-nain]\n  path = /samba/shared-nain\n  browseable = yes\n  writable = yes\n  read only = no\n  guest ok = no\n  valid users = nain`}
                            onCopy={copyToClipboard}
                            copiedId={copiedId}
                            theme={theme}
                            label="ISI KONFIGURASI"
                        />
                    </StepContainer>

                    <StepContainer id={6} title="Restart Service" theme={theme}>
                        <CodeBox id="c6" code="systemctl restart smbd" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} />
                    </StepContainer>

                    {/* Testing Section */}
                    <View style={[styles.testSection, { borderTopColor: theme.border }]}>
                        <View style={styles.stepHeader}>
                            <View style={[styles.stepNumber, { backgroundColor: theme.accent }]}>
                                <Text style={{ color: theme.bg, fontWeight: '900' }}>7</Text>
                            </View>
                            <Text style={[styles.stepTitle, { color: theme.accent }]}>Pengujian Akses</Text>
                        </View>

                        <View style={styles.subSection}>
                            <Text style={[styles.subTitle, { color: theme.accent }]}>Via GUI Windows (Run Command)</Text>
                            <CodeBox id="t1" code="\\192.168.10.28\shared-nain" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} />
                        </View>

                        <View style={styles.subSection}>
                            <Text style={[styles.subTitle, { color: theme.accent }]}>Via Terminal (CMD)</Text>
                            <CodeBox id="t2" code="net use z: \\192.168.10.28\shared-nain /user:nain 123" onCopy={copyToClipboard} copiedId={copiedId} theme={theme} />
                        </View>

                        <View style={[styles.noteBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            <Text style={[styles.noteText, { color: theme.textMuted }]}>
                                <Text style={{ fontWeight: 'bold', color: theme.accent }}>Note: </Text>
                                Jika gagal akses, pastikan Windows Firewall dalam keadaan OFF.
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// --- Sub Components ---

const MiniStep = ({ id, title, children, theme }: any) => (
    <View style={styles.miniStep}>
        <View style={styles.miniHeader}>
            <View style={[styles.miniNumber, { backgroundColor: theme.accent }]}>
                <Text style={{ color: theme.bg, fontSize: 10, fontWeight: 'bold' }}>{id}</Text>
            </View>
            <Text style={[styles.miniTitle, { color: theme.accent }]} numberOfLines={1}>{title}</Text>
        </View>
        {children}
    </View>
);

const StepContainer = ({ id, title, children, theme }: any) => (
    <View style={styles.stepWrapper}>
        <View style={styles.stepHeader}>
            <View style={[styles.stepNumber, { backgroundColor: theme.accent }]}>
                <Text style={{ color: theme.bg, fontWeight: '900' }}>{id}</Text>
            </View>
            <Text style={[styles.stepTitle, { color: theme.accent }]}>{title}</Text>
        </View>
        {children}
    </View>
);

const CodeBox = ({ id, code, label, onCopy, copiedId, theme }: any) => (
    <View style={[styles.codeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={[styles.codeHeader, { borderBottomColor: theme.border }]}>
            <Text style={styles.codeLabel}>{label || "TERMINAL"}</Text>
            <TouchableOpacity onPress={() => onCopy(code, id)}>
                <Text style={[styles.copyLabel, { color: copiedId === id ? '#22c55e' : theme.textMuted }]}>
                    {copiedId === id ? "COPIED" : "COPY"}
                </Text>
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
    content: { paddingHorizontal: 25 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 25 },
    sectionLabel: { fontSize: 10, fontWeight: 'bold', color: '#a1a1aa', letterSpacing: 2 },
    line: { flex: 1, height: 1 },
    gridContainer: { marginBottom: 10 },
    gridRow: { flexDirection: 'row', gap: 15, marginBottom: 15 },
    miniStep: { flex: 1 },
    miniHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    miniNumber: { width: 18, height: 18, borderRadius: 5, justifyContent: 'center', alignItems: 'center' },
    miniTitle: { fontSize: 14, fontWeight: 'bold' },
    stepWrapper: { marginBottom: 30 },
    stepHeader: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 15 },
    stepNumber: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    stepTitle: { fontSize: 22, fontWeight: 'bold' },
    codeCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 10 },
    codeHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1 },
    codeLabel: { fontSize: 8, fontWeight: 'bold', color: '#a1a1aa' },
    copyLabel: { fontSize: 8, fontWeight: 'bold' },
    codeText: { padding: 15, fontSize: 12, fontFamily: 'monospace' },
    testSection: { paddingTop: 40, marginTop: 20, borderTopWidth: 1 },
    subSection: { marginBottom: 20, paddingLeft: 5 },
    subTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
    noteBox: { padding: 20, borderRadius: 24, borderWidth: 1, marginTop: 10 },
    noteText: { fontSize: 13, fontStyle: 'italic', lineHeight: 20 }
});