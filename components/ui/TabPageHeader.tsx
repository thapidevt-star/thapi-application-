import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { GUTTER } from './Screen';
import { AppText } from './Text';

interface TabPageHeaderProps {
  title: string;
  right?: ReactNode;
}

export function TabPageHeader({ title, right }: TabPageHeaderProps) {
  return (
    <View style={styles.header}>
      <AppText variant="titleLg" accessibilityRole="header">{title}</AppText>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    paddingBottom: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
});
