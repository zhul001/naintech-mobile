import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Linking,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Hero } from "@/app/components/Hero";
import { ModuleCard } from "@/app/components/ModuleCard";
import { Navbar } from "@/app/components/Navbar";
import { Colors } from "@/app/constants/Colors";

export default function Home() {
  const [isDark, setIsDark] = useState(false);
  const router = useRouter();

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem("theme");
      if (savedTheme !== null) {
        setIsDark(savedTheme === "dark");
      }
    } catch {
      console.log("Gagal memuat tema");
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTheme();
    }, [])
  );

  const theme = isDark ? Colors.dark : Colors.light;

  const modules = [
    {
      title: "Perintah Debian",
      desc: "Daftar perintah CLI esensial",
      icon: "terminal",
      link: "/command",
    },
    {
      title: "Network",
      desc: "Konfigurasi IP Address debian",
      icon: "network-wired",
      link: "/network-deb",
    },
    {
      title: "Network",
      desc: "Konfigurasi IP Address ubuntu",
      icon: "network-wired",
      link: "/network-ubu",
    },
    {
      title: "Repositori",
      desc: "Manajemen sumber paket APT",
      icon: "archive",
      link: "/repo",
    },
    {
      title: "SSH Server",
      desc: "Akses remote via OpenSSH",
      icon: "lock",
      link: "/sshserver",
    },
    {
      title: "DNS Server",
      desc: "Bind9 domain & IP Mapping",
      icon: "globe",
      link: "/dns",
    },
    {
      title: "Web Server",
      desc: "Apache, PHP, dan MySQL",
      icon: "server",
      link: "/webserver",
    },
    {
      title: "Mail Server",
      desc: "Postfix, Dovecot & Roundcube.",
      icon: "envelope",
      link: "/mailserver/mail-guide",
    },
    {
      title: "FTP Server",
      desc: "File transfer menggunakan vsftpd",
      icon: "folder-open",
      link: "/ftp",
    },
    {
      title: "Proxy Server",
      desc: "Kontrol akses dengan Squid",
      icon: "shield-alt",
      link: "/proxy",
    },
    {
      title: "File Sharing",
      desc: "Berbagi file via Samba",
      icon: "share-alt",
      link: "/samba",
    },
    {
      title: "Panel Server",
      desc: "Manajemen sistem via Webmin",
      icon: "tachometer-alt",
      link: "https://webmin.com/download/",
    },
    {
      title: "Kontainer",
      desc: "Virtualisasi OS via Docker",
      icon: "docker",
      link: "https://docs.docker.com/engine/install/debian/",
    },
    {
      title: "Kontainer",
      desc: "GUI manajemen Docker via portainer",
      icon: "cubes",
      link: "https://docs.portainer.io/start/install-ce/server/docker/linux#docker-compose",
    },
  ];

  const handlePress = (url: string) => {
    if (url.startsWith("http")) {
      Linking.openURL(url);
    } else {
      router.push(url as any);
    }
  };

  return (
    <SafeAreaView 
      key={isDark ? 'dark' : 'light'} 
      style={{ flex: 1, backgroundColor: theme.bg }}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Navbar di luar ScrollView agar tetap di atas */}
      <Navbar colors={theme} />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Section */}
        <Hero colors={theme} />

        {/* Pembatas Section */}
        <View style={styles.sectionDivider}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#71717a' : '#a1a1aa' }]}>
            MODUL PEMBELAJARAN
          </Text>
          <View style={[styles.line, { backgroundColor: theme.border }]} />
        </View>

        {/* Daftar Modul */}
        <View style={styles.moduleGrid}>
          {modules.map((item, index) => (
            <TouchableOpacity
              key={index}
              activeOpacity={0.7}
              onPress={() => handlePress(item.link)}
              style={styles.moduleItem}
            >
              <ModuleCard item={item} colors={theme} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Section Troubleshooting */}
        <View style={styles.troubleSection}>
          <Link href="/troubleshooting" asChild>
            <TouchableOpacity activeOpacity={0.6}>
              <View>
                <Text style={[styles.troubleText, { color: theme.accent }]}>
                  TROUBLESHOOTING
                </Text>
                <View
                  style={[styles.underline, { backgroundColor: theme.accent }]}
                />
              </View>
            </TouchableOpacity>
          </Link>
          <View
            style={[
              styles.line,
              { backgroundColor: theme.border, marginLeft: 15 },
            ]}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 50,
  },
  sectionDivider: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 25,
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 2,
    marginRight: 15,
  },
  line: {
    flex: 1,
    height: 1,
  },
  moduleGrid: {
    paddingHorizontal: 20,
  },
  moduleItem: {
    marginBottom: 12,
    width: '100%',
  },
  troubleSection: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 25,
    marginTop: 40,
  },
  troubleText: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 2,
  },
  underline: {
    height: 1,
    marginTop: 2,
    width: "100%",
  },
});