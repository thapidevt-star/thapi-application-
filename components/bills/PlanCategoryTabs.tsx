import { ScrollView } from 'react-native';
import { Flame } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Pressable';
import { HOT } from './plans/formatPlan';
import { styles } from './plans/planGrid.styles';
import type { Theme } from '@/constants/theme';

type PlanCategoryTabsProps = {
  theme: Theme;
  setTab: (key: string) => void;
  tabs: { key: string }[];
  active: { key: string };
};

export function PlanCategoryTabs({ active, setTab, tabs, theme }: PlanCategoryTabsProps) {
  return (
    <>
      {tabs.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabs}
        >
          {tabs.map((entry) => {
            const on = entry.key === active.key;
            return (
              <Touchable
                key={entry.key}
                onPress={() => setTab(entry.key)}
                haptic="selection"
                pressScale={0.95}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[
                  styles.tab,
                  {
                    backgroundColor: on ? theme.colors.accent : theme.colors.surface,
                    borderColor: on ? theme.colors.accent : theme.colors.border,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                {entry.key === HOT ? (
                  <Flame
                    size={14}
                    color={on ? theme.colors.onAccent : theme.colors.warning}
                    fill={on ? theme.colors.onAccent : theme.colors.warning}
                  />
                ) : null}
                <AppText
                  variant="label"
                  style={{ color: on ? theme.colors.onAccent : theme.colors.textMuted }}
                >
                  {entry.key}
                </AppText>
              </Touchable>
            );
          })}
        </ScrollView>
      ) : null}
    </>
  );
}
