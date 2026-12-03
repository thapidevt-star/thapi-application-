import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="verify" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="set-pin" options={{ gestureEnabled: false, animation: 'fade' }} />

      <Stack.Screen
        name="reset-password"
        options={{ gestureEnabled: false, animation: 'fade' }}
      />
    </Stack>
  );
}
