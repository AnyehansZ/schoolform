import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { Appearance, StatusBar } from 'react-native';
import { PlannerProvider } from '../core/plan-store';
import { useTheme } from '../theme';

function AppShell() {
  const { appearance, mode, palette } = useTheme();

  useEffect(() => {
    Appearance.setColorScheme(appearance === 'system' ? 'unspecified' : appearance);
  }, [appearance]);

  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: palette.paper,
      card: palette.surface,
      text: palette.ink,
      border: palette.line,
      primary: palette.accent,
      notification: palette.marker,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <Stack screenOptions={{
        headerStyle: { backgroundColor: palette.paper },
        headerTintColor: palette.ink,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: palette.paper },
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="courses" options={{ title: 'Academic preview' }} />
        <Stack.Screen name="course/[id]" options={{ title: 'Demo course' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return <PlannerProvider><AppShell /></PlannerProvider>;
}
