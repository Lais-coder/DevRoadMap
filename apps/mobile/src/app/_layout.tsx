import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { EssaysProvider } from '../features/essays/EssaysProvider';
import { SubjectsProvider } from '../features/subjects/SubjectsProvider';
import { TasksProvider } from '../features/tasks/TasksProvider';
import { ThemeProvider, useTheme } from '../theme/ThemeProvider';

import '../../global.css';

function RootNavigator() {
  const { effectiveMode } = useTheme();

  return (
    <>
      <StatusBar style={effectiveMode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <EssaysProvider>
            <SubjectsProvider>
              <TasksProvider>
                <RootNavigator />
              </TasksProvider>
            </SubjectsProvider>
          </EssaysProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
