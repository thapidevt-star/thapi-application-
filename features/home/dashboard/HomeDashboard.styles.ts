import { DASHBOARD_MAX_WIDTH, GUTTER } from "@/components/ui/layout/screenMetrics";
import { spacing } from "@/constants/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },
  content: {
    flexGrow: 1,
    zIndex: 1,
  },
  columns: {
    width: "100%",
    maxWidth: DASHBOARD_MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: GUTTER,
  },
  wideColumns: {
    flexDirection: "row",
    gap: spacing["2xl"],
    marginTop: spacing["2xl"],
  },
  column: { flex: 1, minWidth: 0 },
  columnStart: { marginTop: spacing.lg },
  heroError: {
    marginHorizontal: 0,
  },
  walletActions: {
    marginTop: -spacing["3xl"],
    paddingHorizontal: GUTTER + spacing.sm,
  },
  dealProgress: {
    marginTop: spacing.lg,
  },
  services: {
    marginTop: spacing["3xl"],
  },
  banners: {
    marginTop: spacing["2xl"],
  },
  transactions: {
    marginTop: spacing.sm,
  },
  stackedTransactions: { marginTop: spacing.lg },
  wideTransactions: { flex: 1, minWidth: 0, marginTop: spacing.lg },
});
