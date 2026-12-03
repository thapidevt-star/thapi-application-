import { StyleSheet } from 'react-native';

import { GUTTER } from '@/components/ui/Screen';

export const layout = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 8, gap: 20 },
  section: { gap: 10 },
  copy: { gap: 5, flexShrink: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  fill: { flex: 1, minWidth: 0 },
  actions: { gap: 10 },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  bodyEnd: { marginBottom: 12 },
});
