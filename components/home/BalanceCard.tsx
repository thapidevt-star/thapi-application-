import { AnimatedAmount } from "@/components/ui/AnimatedAmount";
import { Button } from "@/components/ui/Button";
import { Touchable } from "@/components/ui/Pressable";
import { Skeleton } from "@/components/ui/Skeleton";
import { AppText } from "@/components/ui/Text";
import { useTheme } from "@/hooks/useTheme";
import { KV_KEYS, kv } from "@/lib/kv";
import type { Money } from "@/types/domain";
import { formatMoney } from "@/utils/money";
import {
  ArrowUpRight,
  CirclePlus,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react-native";
import { memo, useCallback, useState, type ReactNode } from "react";
import { View } from "react-native";
import { balanceCardColors, styles } from "./BalanceCard.styles";

export interface BalanceCardProps {
  available: Money;
  held: Money;
  locked?: Money;
  loading?: boolean;
  tone?: "default" | "hero";
  supportingContent?: ReactNode;
  onAddMoney?: () => void;
  onTransfer?: () => void;
}

function BalanceCardImpl({
  available,
  held,
  locked,
  loading = false,
  tone = "default",
  supportingContent,
  onAddMoney,
  onTransfer,
}: BalanceCardProps) {
  const theme = useTheme();
  const cardColors = balanceCardColors[theme.scheme];
  const secondaryText = {
    color: tone === "hero" ? "#C4DDD6" : cardColors.secondaryText,
  };
  const [hidden, setHidden] = useState(
    () => kv.get(KV_KEYS.balanceHidden) === "true",
  );

  const toggleHidden = useCallback(() => {
    setHidden((current) => {
      const next = !current;
      kv.set(KV_KEYS.balanceHidden, next ? "true" : "false");
      return next;
    });
  }, []);

  return (
    <View accessibilityLabel="Wallet balance" style={styles.body}>
      <View style={styles.labelRow}>
        <AppText
          variant="label"
          center
          style={tone === "hero" ? { color: theme.hero.balanceLabel } : secondaryText}
        >
          Available balance
        </AppText>
        <Touchable
          onPress={toggleHidden}
          pressScale={0.9}
          haptic="selection"
          hitSlop={6}
          accessibilityLabel={hidden ? "Show balance" : "Hide balance"}
          style={styles.eye}
        >
          {hidden ? (
            <EyeOff size={16} strokeWidth={1.5} color={secondaryText.color} />
          ) : (
            <Eye size={16} strokeWidth={1.5} color={secondaryText.color} />
          )}
        </Touchable>
      </View>

      {loading ? (
        <Skeleton
          width="62%"
          height={40}
          radius={12}
          style={styles.amountSkeleton}
        />
      ) : (
        <AnimatedAmount
          value={available.amount}
          currency={available.currency}
          hidden={hidden}
          color={tone === "hero" ? theme.hero.text : theme.colors.text}
          accessibilityLabel={
            hidden
              ? "Available balance hidden"
              : `Available balance ${formatMoney(available)}`
          }
          style={styles.amount}
        />
      )}

      {supportingContent}

      {held.amount > 0 && !hidden ? (
        <AppText
          variant="captionLg"
          numeric
          style={[styles.held, secondaryText]}
        >
          {formatMoney(held)} on hold
        </AppText>
      ) : null}

      {locked && locked.amount > 0 && !hidden ? (
        <View style={styles.locked}>
          <Lock
            size={13}
            strokeWidth={1.8}
            color={tone === "hero" ? theme.hero.warning : cardColors.warning}
          />
          <AppText
            variant="captionLg"
            numeric
            style={[styles.lockedText, secondaryText]}
          >
            {formatMoney(locked)} locked until verification
          </AppText>
        </View>
      ) : null}

      {onAddMoney && onTransfer ? (
        <View style={styles.actions}>
          <Button
            label="Add"
            size="sm"
            hitSlop={3}
            onPress={onAddMoney}
            icon={({ size, color }) => (
              <CirclePlus size={size} strokeWidth={1.6} color={color} />
            )}
            style={[
              styles.action,
              {
                backgroundColor: cardColors.actionBackground,
                borderColor: cardColors.actionBackground,
              },
            ]}
          />
          <Button
            label="Transfer"
            variant="ghost"
            size="sm"
            hitSlop={3}
            onPress={onTransfer}
            icon={({ size, color }) => (
              <ArrowUpRight size={size} strokeWidth={1.6} color={color} />
            )}
            style={[styles.action, { borderColor: cardColors.transferBorder }]}
          />
        </View>
      ) : null}
    </View>
  );
}

export const BalanceCard = memo(BalanceCardImpl);
