import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export const Hero = ({ colors }: { colors: any }) => (
  <View style={styles.hero}>
    <View style={[styles.badge, { borderColor: colors.border }]}>
      <Text style={styles.badgeText}>DOCUMENTATION 2026</Text>
    </View>
    <Text style={[styles.h1, { color: colors.accent }]}>
      Panduan Konfigurasi{"\n"}
      <Text style={{ color: colors.textMuted }}>Debian Server</Text>
    </Text>
  </View>
);

const styles = StyleSheet.create({
  hero: { padding: 25, paddingTop: 30 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderRadius: 20, marginBottom: 15 },
  badgeText: { fontSize: 9, fontWeight: 'bold', color: '#71717a', letterSpacing: 2 },
  h1: { fontSize: 36, fontWeight: '900', letterSpacing: -1.5, lineHeight: 40 },
});