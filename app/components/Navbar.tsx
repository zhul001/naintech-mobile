import { FontAwesome5 } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React from 'react';
import { Platform, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const Navbar = ({ colors }: any) => {
  return (
    <View style={[
      styles.navbar, 
      { 
        backgroundColor: colors.bg, // Pastikan background tidak transparan
        borderBottomColor: colors.border 
      }
    ]}>
      <Text style={[styles.logo, { color: colors.accent }]}>NAINTECH</Text>
      
      <Link href="/settings" asChild>
        <TouchableOpacity style={[styles.settingsBtn, { borderColor: colors.border }]}>
          <FontAwesome5 name="cog" size={16} color={colors.accent} />
        </TouchableOpacity>
      </Link>
    </View>
  );
};

const styles = StyleSheet.create({
  navbar: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 15, 
    borderBottomWidth: 1,
    // Tambahkan paddingTop khusus Android agar tidak tertabrak jam/status bar
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 10 : 10,
    zIndex: 10, // Memastikan tetap di atas komponen lain
  },
  logo: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', letterSpacing: -1 },
  settingsBtn: { 
    width: 38, height: 38, borderRadius: 19, 
    borderWidth: 1, justifyContent: 'center', alignItems: 'center' 
  },
});