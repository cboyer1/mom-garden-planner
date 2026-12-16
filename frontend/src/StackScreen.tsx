import { useRouter } from "expo-router";
import { ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts, makeStyles, spacing } from "./theme";
import { Icon, Tap } from "./ui";

export function StackScreen({ title, children, header, scroll = true }: { title: string; children: ReactNode; header?: ReactNode; scroll?: boolean }) {
  const st = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={st.root}>
      <View style={[st.header, { paddingTop: insets.top + spacing.xs }]}>
        <View style={st.row}>
          <Tap testID="back-button" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={st.back}><Icon name="arrow-left" size={22} /></Tap>
          <Text style={st.title} numberOfLines={1}>{title}</Text>
        </View>
        {header}
      </View>
      {scroll ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: insets.bottom + spacing.xl }}>{children}</ScrollView>
      ) : children}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  header: { paddingHorizontal: spacing.lg, borderBottomWidth: 1, borderBottomColor: c.border, paddingBottom: spacing.xs },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  back: { width: 44, height: 44, justifyContent: "center" },
  title: { fontFamily: fonts.display, fontSize: 22, color: c.onSurface, flex: 1 },
}));
