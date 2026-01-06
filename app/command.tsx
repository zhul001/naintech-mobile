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

export default function CommandPage() {
  const [isDark, setIsDark] = useState(false);
  const [isReady, setIsReady] = useState(false); // State untuk mencegah flash putih
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      setIsDark(savedTheme === 'dark');
    } catch {
      console.log("Error loading theme");
    } finally {
      setIsReady(true); // Tema sudah dimuat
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

  // Tampilkan View kosong berwarna gelap JIKA tema belum siap
  // Ini kunci agar tidak merender default putih saat masuk halaman
  if (!isReady) {
    return <View style={{ flex: 1, backgroundColor: '#0a0a0a' }} />;
  }

  const commandGroups = [
    {
      category: "Navigasi & File",
      commands: [
        { cmd: "pwd", desc: "Cek lokasi direktori saat ini" },
        { cmd: "ls -la", desc: "List file termasuk file tersembunyi" },
        { cmd: "cd /var/www/html", desc: "Masuk ke direktori web server" },
        { cmd: "mkdir folder_baru", desc: "Membuat direktori baru" },
        { cmd: "touch file.txt", desc: "Membuat file kosong baru" },
        { cmd: "nano file.txt", desc: "Edit file teks via terminal" },
        { cmd: "rm -rf folder", desc: "Hapus folder dan isinya paksa" },
        { cmd: "cp -r asal tujuan", desc: "Salin folder dan isinya" },
        { cmd: "mv file.txt /tmp", desc: "Pindahkan atau ganti nama file" },
        { cmd: "cat /etc/issue", desc: "Cek versi Debian yang berjalan" },
      ]
    },
    {
      category: "Manajemen Paket (APT)",
      commands: [
        { cmd: "apt update", desc: "Update daftar paket repositori" },
        { cmd: "apt upgrade", desc: "Update semua software terinstal" },
        { cmd: "apt install nama", desc: "Instal paket software baru" },
        { cmd: "apt remove nama", desc: "Hapus paket software" },
        { cmd: "apt purge nama", desc: "Hapus paket hingga konfigurasinya" },
        { cmd: "apt autoremove", desc: "Hapus paket tak terpakai" },
        { cmd: "apt search kata", desc: "Cari paket di repositori" },
      ]
    },
    {
      category: "Jaringan & Server",
      commands: [
        { cmd: "ip a", desc: "Cek IP Address dan Interface" },
        { cmd: "nano /etc/network/interfaces", desc: "Konfigurasi IP manual" },
        { cmd: "systemctl restart networking", desc: "Restart layanan jaringan" },
        { cmd: "ping google.com", desc: "Cek koneksi internet" },
        { cmd: "netstat -plntu", desc: "Cek port yang sedang terbuka" },
        { cmd: "ssh user@ip-server", desc: "Remote server via SSH" },
        { cmd: "ufw allow 80", desc: "Buka port 80 (HTTP) di firewall" },
      ]
    },
    {
      category: "Sistem & Hak Akses",
      commands: [
        { cmd: "su -", desc: "Login sebagai superuser (root)" },
        { cmd: "sudo command", desc: "Jalankan perintah sebagai root" },
        { cmd: "chmod 777 file", desc: "Buka akses file seluas-luasnya" },
        { cmd: "chown user:group file", desc: "Ganti pemilik file/folder" },
        { cmd: "df -h", desc: "Cek sisa kapasitas penyimpanan" },
        { cmd: "free -m", desc: "Cek penggunaan RAM (MegaByte)" },
        { cmd: "reboot", desc: "Restart komputer/server" },
        { cmd: "poweroff", desc: "Matikan komputer/server" },
      ]
    }
  ];

  return (
    <SafeAreaView 
      key={isDark ? 'dark' : 'light'} 
      style={{ flex: 1, backgroundColor: theme.bg }}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      <View style={{ flex: 1, backgroundColor: theme.bg }}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.badge, { borderColor: theme.border }]}>
              <Text style={styles.badgeText}>DEBIAN CHEAT SHEET</Text>
            </View>
            <Text style={[styles.title, { color: theme.accent }]}>
              Perintah <Text style={{ color: theme.textMuted }}>Esensial</Text>
            </Text>
          </View>

          {/* Content */}
          {commandGroups.map((group, gIdx) => (
            <View key={gIdx} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{group.category}</Text>
                <View style={[styles.line, { backgroundColor: theme.border }]} />
              </View>

              <View style={styles.grid}>
                {group.commands.map((c, cIdx) => {
                  const id = `btn-${gIdx}-${cIdx}`;
                  const isCopied = copiedId === id;

                  return (
                    <View key={cIdx} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                      <View style={styles.cardInfo}>
                        <Text style={[styles.cmdText, { color: theme.accent }]}>{c.cmd}</Text>
                        <Text style={[styles.descText, { color: theme.textMuted }]}>{c.desc}</Text>
                      </View>
                      
                      <TouchableOpacity 
                        onPress={() => copyToClipboard(c.cmd, id)}
                        style={[styles.copyBtn, { backgroundColor: theme.bg, borderColor: theme.border }]}
                      >
                        <FontAwesome5 
                          name={isCopied ? "check" : "copy"} 
                          size={12} 
                          color={isCopied ? "#22c55e" : theme.textMuted} 
                        />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 40, marginTop: 20 },
  header: { padding: 25, paddingTop: 30 },
  badge: { 
    alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, 
    borderWidth: 1, borderRadius: 20, marginBottom: 15 
  },
  badgeText: { fontSize: 9, fontWeight: 'bold', color: '#71717a', letterSpacing: 2 },
  title: { fontSize: 40, fontWeight: '900', letterSpacing: -1.5 },
  section: { marginTop: 20 },
  sectionHeader: { 
    flexDirection: 'row', alignItems: 'center', 
    paddingHorizontal: 25, marginBottom: 15 
  },
  sectionTitle: { 
    fontSize: 10, fontWeight: '900', color: '#a1a1aa', 
    letterSpacing: 2, marginRight: 15 
  },
  line: { flex: 1, height: 1 },
  grid: { paddingHorizontal: 20, gap: 10 },
  card: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderRadius: 16, borderWidth: 1
  },
  cardInfo: { flex: 1 },
  cmdText: { fontFamily: 'monospace', fontSize: 14, fontWeight: 'bold' },
  descText: { fontSize: 11, marginTop: 2 },
  copyBtn: { 
    width: 32, height: 32, borderRadius: 8, 
    borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginLeft: 10
  }
});