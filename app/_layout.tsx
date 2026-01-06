import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/app/constants/Colors';
import { View, StyleSheet } from 'react-native';

export default function Layout() {
  const [isDark, setIsDark] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const getTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('theme');
        setIsDark(savedTheme === 'dark');
      } catch (e) {
        console.log("Error loading theme", e);
      } finally {
        setIsReady(true);
      }
    };
    getTheme();
  }, []);

  const theme = isDark ? Colors.dark : Colors.light;

  if (!isReady) {
    return <View style={{ flex: 1, backgroundColor: '#0a0a0a' }} />;
  }

  return (
    <View style={[styles.rootContainer, { backgroundColor: theme.bg }]}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade', 
          contentStyle: { backgroundColor: theme.bg },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="/mail-server/mail-guide" />
        <Stack.Screen name="/mail-server/smtp-auth" />
        <Stack.Screen name="/mail-server/tls-mail" />
        <Stack.Screen name="/mail-server/antar-vm" />
        <Stack.Screen name="troubleshooting" />
        <Stack.Screen name="settings" />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
  },
});