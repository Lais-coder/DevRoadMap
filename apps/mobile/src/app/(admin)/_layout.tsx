import { Stack } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'admin',
};

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: 'transparent' },
      }}
    />
  );
}
