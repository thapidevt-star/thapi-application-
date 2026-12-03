import { fonts, spacing } from "@/constants/theme";
import { StyleSheet } from "react-native";

const BALANCE_ACTION_MIN_WIDTH = 104;

export const balanceCardColors = {
  light: {
    secondaryText: "#48645A",
    actionBackground: "#096E61",
    transferBorder: "#BBD1C8",
    warning: "#805511",
  },
  dark: {
    secondaryText: "#B3CCC3",
    actionBackground: "#14D9C4",
    transferBorder: "#355049",
    warning: "#F5B851",
  },
} as const;

export const styles = StyleSheet.create({
  body: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing["2xl"],
  },
  labelRow: {
    alignSelf: "center",
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 36,
  },
  eye: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 32,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  amount: {
    fontFamily: fonts.bold,
    textAlign: "center",
  },
  amountSkeleton: {
    alignSelf: "center",
    marginVertical: 2,
  },
  held: {
    marginTop: 6,
    textAlign: "center",
  },
  locked: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 8,
    marginTop: 12,
  },
  lockedText: {
    flexShrink: 1,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginTop: spacing.xl,
  },
  action: {
    minWidth: BALANCE_ACTION_MIN_WIDTH,
    paddingHorizontal: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
