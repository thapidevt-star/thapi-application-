import { Redirect, Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { FloatingTabBar } from '@/components/shared/FloatingTabBar';
import { escrowCopy } from '@/constants/escrowCopy';
import { useSession } from '@/hooks/useSession';

export default function TabsLayout() {
  const { status, hasPin } = useSession();

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!hasPin) return <Redirect href="/(auth)/set-pin" />;

  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
        tabBar={(props) => <FloatingTabBar {...props} />}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="escrow" options={{ title: escrowCopy.tabLabel }} />
        <Tabs.Screen name="pay" options={{ title: 'Pay' }} />
        <Tabs.Screen name="activity" options={{ title: 'History' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
