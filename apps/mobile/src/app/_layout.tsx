import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '../features/auth/AuthProvider';
import { APP_FONTS } from '../theme/fonts';
import { ThemeProvider, useTheme } from '../theme/ThemeProvider';
import { useBrowserThemeColor } from '../theme/useBrowserThemeColor';

import '../../global.css';

function RootNavigator() {
  const { colors, effectiveMode } = useTheme();
  const { status, user } = useAuth();
  useBrowserThemeColor(colors.background);

  const isSignedIn = status === 'signedIn' && user !== null;
  const isStudent = isSignedIn && user.role === 'user';
  const isAdmin = isSignedIn && user.role === 'admin';

  return (
    <>
      <StatusBar style={effectiveMode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
      >
        {/* Sem sessão (ou restaurando): só a tela de login. */}
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        {/* Usuário comum: app de estudos. */}
        <Stack.Protected guard={isStudent}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        {/* Admin: área separada, sem acesso às telas de estudo. */}
        <Stack.Protected guard={isAdmin}>
          <Stack.Screen name="(admin)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [areFontsLoaded, fontError] = useFonts(APP_FONTS);
  // Se a fonte falhar, o app abre com a do sistema.
  if (!areFontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
