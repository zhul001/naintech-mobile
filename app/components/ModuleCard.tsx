import { FontAwesome5 } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export const ModuleCard = ({ item, colors }: any) => {
  // Membersihkan prefix 'fa-' agar ikon muncul di Expo
  const iconName = item.icon.replace('fa-', '').replace('fa-solid ', '');

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Baris Atas: Icon dan Title */}
      <View style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor: colors.bg }]}>
          <FontAwesome5 name={iconName} size={18} color={colors.accent} />
        </View>
        <Text style={[styles.cardTitle, { color: colors.accent }]}>{item.title}</Text>
      </View>

      {/* Baris Bawah: Deskripsi */}
      <Text style={[styles.cardDesc, { color: colors.textMuted }]}>{item.desc}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { padding: 20, borderRadius: 24, borderWidth: 1, marginBottom: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconBox: { 
    width: 40, height: 40, borderRadius: 10, 
    justifyContent: 'center', alignItems: 'center', marginRight: 15 
  },
  cardTitle: { fontSize: 17, fontWeight: 'bold', flex: 1 },
  cardDesc: { fontSize: 13, lineHeight: 20, paddingLeft: 2 },
});