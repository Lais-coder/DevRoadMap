import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TasksProvider } from '../features/tasks/TasksProvider';

import '../../global.css';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <TasksProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false }} />
        </TasksProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
